import React from 'react';

export default function App() {
  return (
    <div className="flex flex-col h-screen bg-[#070b12] text-slate-100">
      <header className="h-[62px] bg-[#0d131f]/90 border-b border-white/10 flex items-center justify-between px-6 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center font-extrabold text-[#042f2e] text-sm shadow-[0_0_20px_rgba(16,185,129,0.3)]">
            WT
          </div>
          <span className="font-extrabold text-lg bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
            WorldTalk
          </span>
          <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            2-PERSON BILINGUAL
          </span>
        </div>
      </header>
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#0d131f] border border-white/10 rounded-3xl p-8 text-center shadow-2xl">
          <h1 className="text-2xl font-extrabold mb-2">WorldTalk Web App</h1>
          <p className="text-xs text-slate-400 mb-6">
            Private 2-Person Bilingual Rooms with Real-time Translation & Audio Speech.
          </p>
          <a
            href="/"
            className="inline-block w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-[#022c22] font-extrabold text-sm shadow-lg hover:brightness-110 transition"
          >
            Launch WorldTalk Experience
          </a>
        </div>
      </main>
    </div>
  );
}
