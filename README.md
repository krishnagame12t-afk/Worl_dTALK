# 🌐 WorldTalk — 2-Person Bilingual Private Chat

> A real-time, zero-storage private chat web app that connects exactly two people across different languages. Sender speaks or types in any language; the receiver reads and listens in theirs.

---

## 🚀 Quick Start (Local Development)

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### 2. Run the App Locally
WorldTalk comes with an instant zero-dependency local server ready out of the box:

```bash
# 1. Start the WorldTalk local server (Port 5000)
npm start
# or double-click launch.bat on Windows
```

Open your browser to:
👉 **`http://localhost:5000`**

### 3. Vite Development Mode
If you prefer developing with Vite HMR:
```bash
npm install
npm run dev
```

---

## 🛠️ Open-Source Libraries, APIs & Documentation

| Technology / API | Purpose | Documentation Link |
|---|---|---|
| **React 19** | Modern UI component rendering | [react.dev](https://react.dev/) |
| **Vite** | Ultra-fast build tool and local dev server | [vitejs.dev](https://vitejs.dev/) |
| **Tailwind CSS** | Responsive dark modern design system | [tailwindcss.com](https://tailwindcss.com/) |
| **Lucide Icons** | Crisp UI symbols & feather icons | [lucide.dev](https://lucide.dev/) |
| **PeerJS (WebRTC)** | Real-time cross-device peer-to-peer data channels | [peerjs.com](https://peerjs.com/) |
| **MyMemory Translation API** | Free multi-language translation pipeline with CORS | [mymemory.translated.net](https://mymemory.translated.net/doc/spec.php) |
| **Web Speech API** | Native Text-to-Speech (TTS) audio and Speech-to-Text | [developer.mozilla.org](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API) |

---

## ☁️ Free Multi-Device Cloud Deployment

Deploy WorldTalk online so two people on separate smartphones anywhere in the world can connect using a room code (`WT-XXXX`).

### Option A: Deploy to Netlify Drop (Fastest — 60 Seconds, Zero CLI)
1. Build the production files:
   ```bash
   npm run build
   ```
2. Navigate to [app.netlify.com/drop](https://app.netlify.com/drop) in your browser.
3. Drag and drop the generated `dist/` folder (or upload your project root) directly into the upload area.
4. Netlify will instantly provide a live HTTPS URL (e.g., `https://worldtalk-chat.netlify.app`). Share this URL with your friend!

---

### Option B: Deploy to Vercel
1. Install Vercel CLI (or connect via GitHub):
   ```bash
   npm install -g vercel
   ```
2. Run the deployment command from the project folder:
   ```bash
   vercel
   ```
3. Follow the 3 prompts:
   - *Set up and deploy?* **Y**
   - *Which scope?* (Select your account)
   - *Link to existing project?* **N**
4. Vercel automatically detects Vite and provides your live production URL.

---

## 🔒 The 2-Person Private Room Rules
1. **Strict 2-Person Gate**:
   - When Person A creates a room (`WT-7821`), the chat is locked with an animated radar pulse (`Waiting for 2nd person...`).
   - Only when Person B enters `WT-7821` from another phone or tab does the room unlock for **both users simultaneously**.
   - A 3rd user attempting to join with that code is automatically blocked with a *"Room Full (2/2)"* notice.
2. **Tab Session Isolation**:
   - Uses `sessionStorage` so testing with multiple tabs in the same browser will never overwrite IDs or kick each other out.
3. **Live Translation & Audio**:
   - Person A types in English: *"Hello, how are you?"*
   - Person B receives real Hindi: *"हैलो, आप कैसे हैं?"*
   - Person B can tap **"Show original"** to peek at English, or tap **"🔊 Listen"** to hear it spoken aloud.
4. **🔥 Burn Room**:
   - Tapping **Burn Room** immediately severs the P2P connection and wipes all chat memory on both devices.

---

## 📁 Source Package
The complete standalone project package is bundled as `WorldTalk-Source.zip` in the project root.
