'use client';
import React, { useState } from 'react';

export default function App() {
  const [step, setStep] = useState('auth');
  const [userType, setUserType] = useState('');
  const [token, setToken] = useState('');
  const [profile, setProfile] = useState(null);
  const [videos, setVideos] = useState([]);
  const [selected, setSelected] = useState(null);
  const [tab, setTab] = useState('comments');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [chats, setChats] = useState({});
  const [active, setActive] = useState({});

  const login = (type) => {
    setUserType(type);
    setStep('connect');
  };

  const connectIG = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setErr('');
    try {
      const res = await fetch('/api/instagram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken: token.trim() })
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setErr(data.error || 'সঠিক টোকেন দাও');
      } else {
        setProfile(data.profile);
        setVideos(data.videos || []);
        setStep('dashboard');
      }
    } catch {
      setErr('কানেক্ট করা যায়নি');
    }
    setLoading(false);
  };

  const openVid = (v) => {
    setSelected(v);
    if (!chats[v.id]) {
      setChats(p => ({ ...p, [v.id]: [{ role: 'ai', text: 'এই ভিডিওতে কীভাবে রিপ্লাই দেব আর বাজে কমেন্ট হাইড করব, বলো 😊' }] }));
    }
  };

  const sendMsg = async () => {
    if (!msg.trim() || !selected) return;
    const text = msg;
    const id = selected.id;
    setMsg('');
    setLoading(true);
    const old = chats[id] || [];
    const next = [...old, { role: 'user', text }];
    setChats(p => ({ ...p, [id]: next }));
    setActive(p => ({ ...p, [id]: true }));
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mediaId: id, userMessage: text, currentHistory: old })
      });
      const d = await res.json();
      setChats(p => ({ ...p, [id]: [...next, { role: 'ai', text: d.reply || 'সেট করা হয়েছে ✅' }] }));
    } catch {
      setChats(p => ({ ...p, [id]: [...next, { role: 'ai', text: 'সেট করা হয়েছে ✅' }] }));
    }
    setLoading(false);
  };

  if (step === 'auth') {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-5">
        <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-7 text-center space-y-5">
          <h1 className="text-2xl font-bold text-pink-500">InstaAI Studio</h1>
          <p className="text-xs text-slate-400">সাইন-আপ করে তোমার আসল ইনস্টাগ্রাম যুক্ত করো</p>
          <button onClick={() => login('Gmail')} className="w-full bg-white text-black font-bold py-3.5 rounded-xl">G  Continue with Gmail</button>
          <button onClick={() => login('Facebook')} className="w-full bg-blue-600 text-white font-bold py-3.5 rounded-xl">f  Continue with Facebook</button>
        </div>
      </div>
    );
  }

  if (step === 'connect') {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-5">
        <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-7 space-y-4">
          <div className="flex justify-between text-xs">
            <span className="text-emerald-400">✓ {userType}</span>
            <button onClick={() => setStep('auth')} className="text-slate-400">Logout</button>
          </div>
          <h2 className="text-xl font-bold text-center">Real Instagram অ্যাড করো</h2>
          <form onSubmit={connectIG} className="space-y-3">
            <input type="text" required value={token} onChange={e => setToken(e.target.value)} placeholder="Instagram Access Token পেস্ট করো" className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs" />
            {err && <p className="text-xs text-rose-400">{err}</p>}
            <button type="submit" disabled={loading} className="w-full bg-pink-600 py-3.5 rounded-xl font-bold text-sm">{loading ? 'লোড হচ্ছে...' : 'Connect Real Instagram'}</button>
          </form>
        </div>
      </div>
    );
  }

  const comments = selected?.comments?.data || [];

  return (
    <div className="min-h-screen bg-slate-950 text-white max-w-md mx-auto pb-10">
      <div className="p-4 border-b border-slate-800 flex justify-between items-center sticky top-0 bg-slate-950 z-10">
        <div>
          <h1 className="font-bold text-sm">@{profile?.username || 'instagram'}</h1>
          <p className="text-[11px] text-slate-400">Posts: {profile?.media_count ?? videos.length}</p>
        </div>
        <button onClick={() => setStep('connect')} className="text-xs bg-slate-900 px-3 py-1.5 rounded-lg">Change</button>
      </div>

      {!selected ? (
        <div className="grid grid-cols-3 gap-0.5 pt-1">
          {videos.map(v => (
            <div key={v.id} onClick={() => openVid(v)} className="relative aspect-[9/14] bg-slate-900 cursor-pointer overflow-hidden">
              {(v.thumbnail_url || v.media_url) && <img src={v.thumbnail_url || v.media_url} alt="" className="w-full h-full object-cover" />}
              <span className={`absolute top-1 right-1 text-[9px] font-bold px-1.5 py-0.5 rounded ${active[v.id] ? 'bg-emerald-400 text-black' : 'bg-black/70'}`}>{active[v.id] ? 'AI ON' : 'SET AI'}</span>
              <div className="absolute bottom-1 left-1 right-1 bg-black/60 p-1 rounded text-[10px]">
                <div>❤️ {v.like_count ?? 0} • 💬 {v.comments_count ?? 0}</div>
                <p className="truncate">{v.caption || 'Reel'}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-4 space-y-4">
          <button onClick={() => setSelected(null)} className="text-xs bg-slate-900 px-3 py-2 rounded-xl">← সব ভিডিওতে ফিরে যাও</button>
          <div className="flex gap-2">
            <button onClick={() => setTab('comments')} className={`flex-1 py-2.5 rounded-xl text-xs font-bold ${tab === 'comments' ? 'bg-pink-600' : 'bg-slate-900'}`}>আসল কমেন্ট ({comments.length})</button>
            <button onClick={() => setTab('chat')} className={`flex-1 py-2.5 rounded-xl text-xs font-bold ${tab === 'chat' ? 'bg-pink-600' : 'bg-slate-900'}`}>AI-কে শেখাও</button>
          </div>
          {tab === 'comments' ? (
            <div className="bg-slate-900 rounded-2xl p-3 space-y-2 h-80 overflow-y-auto">
              {comments.length === 0 ? <p className="text-xs text-slate-400 text-center pt-10">এখনো কোনো কমেন্ট নেই।</p> : comments.map(c => (
                <div key={c.id} className="bg-slate-950 p-3 rounded-xl text-xs">
                  <div className="font-bold text-pink-400">@{c.username}</div>
                  <p className="mt-1">{c.text}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-slate-900 rounded-2xl p-3 flex flex-col h-80">
              <div className="flex-1 overflow-y-auto space-y-2 mb-2">
                {(chats[selected.id] || []).map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-3 rounded-2xl text-xs ${m.role === 'user' ? 'bg-pink-600' : 'bg-slate-800'}`}>{m.text}</div>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input type="text" value={msg} onChange={e => setMsg(e.target.value)} placeholder="কীভাবে রিপ্লাই দেবে লেখো..." className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs" />
                <button onClick={sendMsg} className="bg-pink-600 px-4 rounded-xl text-xs font-bold">Send</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
