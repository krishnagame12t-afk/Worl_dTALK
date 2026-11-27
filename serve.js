import http from 'http';
import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 5000;
const HTML_FILE = path.join(__dirname, 'index.html');
const ZIP_FILE = path.join(__dirname, 'WorldTalk-Source.zip');

// In-memory Room State: roomCode -> { clients: Map(sessionId -> res) }
const rooms = new Map();

// Helper to query MyMemory API from server
function translateWithMyMemory(text, fromLang, toLang) {
  return new Promise((resolve) => {
    if (!text || text.trim() === '') return resolve(text);
    const sl = fromLang || 'en';
    const tl = toLang || 'hi';
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(sl)}|${encodeURIComponent(tl)}`;
    
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.responseData && parsed.responseData.translatedText) {
            return resolve(parsed.responseData.translatedText);
          }
        } catch (e) {}
        resolve(text);
      });
    }).on('error', () => resolve(text));
  });
}

function broadcastToRoom(roomCode, eventData, excludeSessionId = null) {
  const room = rooms.get(roomCode);
  if (!room) return;
  const payload = `data: ${JSON.stringify(eventData)}\n\n`;

  for (const [sessionId, client] of room.clients.entries()) {
    if (excludeSessionId && sessionId === excludeSessionId) continue;
    try {
      client.res.write(payload);
    } catch (err) {
      console.warn(`Failed to send to session ${sessionId}:`, err);
    }
  }
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url, `http://localhost:${PORT}`);

  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // 1. Download Source ZIP Route
  if (reqUrl.pathname === '/download' || reqUrl.pathname === '/WorldTalk-Source.zip') {
    if (fs.existsSync(ZIP_FILE)) {
      const stat = fs.statSync(ZIP_FILE);
      res.writeHead(200, {
        'Content-Type': 'application/zip',
        'Content-Disposition': 'attachment; filename="WorldTalk-Source.zip"',
        'Content-Length': stat.size
      });
      fs.createReadStream(ZIP_FILE).pipe(res);
      return;
    }
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('WorldTalk-Source.zip is being prepared. Please refresh in a moment.');
    return;
  }

  // 2. Translation Proxy API
  if (reqUrl.pathname === '/api/translate') {
    const text = reqUrl.searchParams.get('text') || '';
    const from = reqUrl.searchParams.get('from') || 'en';
    const to = reqUrl.searchParams.get('to') || 'hi';

    const translated = await translateWithMyMemory(text, from, to);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ originalText: text, translatedText: translated, from, to }));
    return;
  }

  // 3. Server-Sent Events (SSE) Room Connection
  if (reqUrl.pathname === '/api/room-stream') {
    const roomCode = (reqUrl.searchParams.get('room') || '').toUpperCase().trim();
    const sessionId = (reqUrl.searchParams.get('session') || '').trim();

    if (!roomCode || !sessionId) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Missing room or session' }));
      return;
    }

    if (!rooms.has(roomCode)) {
      rooms.set(roomCode, { clients: new Map() });
    }

    const room = rooms.get(roomCode);

    // Enforce 2-Person Limit: Allow existing sessions or up to 2 unique sessions
    if (!room.clients.has(sessionId) && room.clients.size >= 2) {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive'
      });
      res.write(`data: ${JSON.stringify({ type: 'ROOM_FULL', message: 'Room already has 2 participants.' })}\n\n`);
      setTimeout(() => res.end(), 500);
      return;
    }

    // Connect SSE
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive'
    });

    room.clients.set(sessionId, { res, joinedAt: Date.now() });

    // If 1 person: send waiting status
    if (room.clients.size === 1) {
      res.write(`data: ${JSON.stringify({ type: 'ROOM_WAITING', count: 1, roomCode })}\n\n`);
    }

    // If 2 people: unlock for BOTH!
    if (room.clients.size === 2) {
      const sessionIds = Array.from(room.clients.keys());
      broadcastToRoom(roomCode, {
        type: 'ROOM_UNLOCKED',
        count: 2,
        roomCode,
        sessionIds
      });
    }

    // Handle Client Disconnect
    req.on('close', () => {
      const activeRoom = rooms.get(roomCode);
      if (activeRoom) {
        activeRoom.clients.delete(sessionId);
        if (activeRoom.clients.size === 0) {
          rooms.delete(roomCode);
        } else {
          broadcastToRoom(roomCode, {
            type: 'PARTNER_LEFT',
            count: activeRoom.clients.size,
            roomCode
          });
        }
      }
    });

    return;
  }

  // 4. Send Message API
  if (reqUrl.pathname === '/api/send-message' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        const payload = JSON.parse(body);
        const { roomCode, senderSessionId, text, sourceLang } = payload;

        if (roomCode && text) {
          broadcastToRoom(roomCode.toUpperCase(), {
            type: 'CHAT_MESSAGE',
            id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            senderSessionId,
            text,
            sourceLang: sourceLang || 'en',
            timestamp: Date.now()
          }, senderSessionId);
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }
    });
    return;
  }

  // 5. Burn Room API
  if (reqUrl.pathname === '/api/burn-room' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        const payload = JSON.parse(body);
        const { roomCode } = payload;
        if (roomCode) {
          const upperCode = roomCode.toUpperCase();
          broadcastToRoom(upperCode, { type: 'BURN_ROOM', roomCode: upperCode });
          rooms.delete(upperCode);
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }
    });
    return;
  }

  // 6. Serve Main Web App
  fs.readFile(HTML_FILE, (err, data) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Error loading WorldTalk application');
      return;
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(data);
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`WorldTalk web server running live at http://localhost:${PORT}/`);
});
