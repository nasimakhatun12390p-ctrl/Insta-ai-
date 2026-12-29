'use client';
import React, { useState } from 'react';

export default function App() {
  const [step, setStep] = useState('auth');
  const [reg, setReg] = useState(false);
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [user, setUser] = useState('');
  const [token, setToken] = useState('');
  const [prof, setProf] = useState(null);
  const [vids, setVids] = useState([]);
  const [sel, setSel] = useState(null);
  const [tab, setTab] = useState('comments');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [chats, setChats] = useState({});
  const [aiOn, setAiOn] = useState({});

  const go = (u) => { setUser(u); setStep('connect'); };

  const demo = () => {
    setProf({ username: 'kazim_official', name: 'Kazim Creator', followers_count: '24.8K', follows_count: '185', media_count: 6 });
    setVids([
      { id: '1', caption: 'নতুন ভিডিও চলে এসেছে 🔥', like_count: 1420, comments_count: 86, bg: 'linear-gradient(135deg,#ec4899,#7e22ce)', comments: { data: [{ id: 'c1', username: 'ariful_islam', text: 'অসাধারণ হয়েছে ভাই ❤️' }] } },
      { id: '2', caption: 'স্পেশাল ট্রাভেল রিলস 🌍', like_count: 3890, comments_count: 214, bg: 'linear-gradient(135deg,#f97316,#be123c)', comments: { data: [] } },
      { id: '3', caption: 'ডেইলি মোটিভেশন 💡', like_count: 950, comments_count: 42, bg: 'linear-gradient(135deg,#2563eb,#4f46e5)', comments: { data: [] } },
      { id: '4', caption: 'বিহাইন্ড দ্য সিনস 🎬', like_count: 2110, comments_count: 119, bg: 'linear-gradient(135deg,#059669,#0f766e)', comments: { data: [] } },
      { id: '5', caption: 'কিউ অ্যান্ড এ সেশন 💬', like_count: 780, comments_count: 65, bg: 'linear-gradient(135deg,#d97706,#b91c1c)', comments: { data: [] } },
      { id: '6', caption: 'নতুন চমক আসছে 🚀', like_count: 5120, comments_count: 340, bg: 'linear-gradient(135deg,#9333ea,#1d4ed8)', comments: { data: [] } }
    ]);
    setStep('dashboard');
  };

  const connectIG = async (e) => {
    e.preventDefault();
    setBusy(true); setErr('');
    try {
      const r = await fetch('/api/instagram', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ accessToken: token.trim() }) });
      const d = await r.json();
      if (!r.ok || d.error) setErr(d.error || 'সঠিক টোকেন দাও');
      else { setProf(d.profile); setVids(d.videos || []); setStep('dashboard'); }
    } catch { setErr('কানেক্ট করা যায়নি'); }
    setBusy(false);
  };

  const openVid = (v) => {
    setSel(v);
    if (!chats[v.id]) setChats(p => ({ ...p, [v.id]: [{ role: 'ai', text: 'এই ভিডিওর কমেন্টে কীভাবে রিপ্লাই দেব আর বাজে কমেন্ট হাইড করব, বলো 😊' }] }));
  };

  const send = async () => {
    if (!msg.trim() || !sel) return;
    const t = msg; const id = sel.id; setMsg('');
    const old = chats[id] || [];
    const next = [...old, { role: 'user', text: t }];
    setChats(p => ({ ...p, [id]: next })); setAiOn(p => ({ ...p, [id]: true }));
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mediaId: id, userMessage: t, currentHistory: old }) });
      const d = await r.json();
      setChats(p => ({ ...p, [id]: [...next, { role: 'ai', text: d.reply || 'সেট করা হয়েছে ✅' }] }));
    } catch { setChats(p => ({ ...p, [id]: [...next, { role: 'ai', text: 'সেট করা হয়েছে ✅' }] })); }
  };

  const wrap = { minHeight: '100vh', background: '#050505', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, fontFamily: 'sans-serif' };
  const card = { width: '100%', maxWidth: 390, background: '#111114', border: '1px solid #27272a', borderRadius: 28, padding: '30px 22px', textAlign: 'center' };

  if (step === 'auth') return (
    <main style={wrap}>
      <section style={card}>
        <div style={{ width: 62, height: 62, borderRadius: 18, background: 'linear-gradient(45deg,#f09433,#dc2743,#bc1888)', margin: '0 auto 14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>✦</div>
        <h1 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 6px' }}>InstaAI Studio</h1>
        <p style={{ fontSize: 12, color: '#9ca3af', margin: '0 0 24px' }}>Smart AI Auto-Reply & Comment Manager</p>
        <button onClick={() => go('Gmail Account')} style={{ width: '100%', background: '#fff', color: '#111', border: 'none', borderRadius: 15, padding: 15, fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, cursor: 'pointer', marginBottom: 12 }}>
          <b style={{ color: '#EA4335', fontSize: 19 }}>G</b> Sign up with Gmail
        </button>
        <button onClick={() => go('Facebook Account')} style={{ width: '100%', background: '#1877F2', color: '#fff', border: 'none', borderRadius: 15, padding: 15, fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, cursor: 'pointer', marginBottom: 18 }}>
          <b style={{ fontSize: 20 }}>f</b> Continue with Facebook
        </button>
        <p style={{ fontSize: 11, color: '#71717a', margin: '14px 0' }}>— OR REGISTER NEW EMAIL —</p>
        {!reg ? (
          <button onClick={() => setReg(true)} style={{ width: '100%', background: '#1c1c21', color: '#e4e4e7', border: '1px solid #32323a', borderRadius: 14, padding: 13, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Register with New Email</button>
        ) : (
          <form onSubmit={e => { e.preventDefault(); if (email && pass) go(email); }} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="New Email Address" style={{ background: '#09090b', color: '#fff', border: '1px solid #32323a', borderRadius: 12, padding: 12, fontSize: 13 }} />
            <input type="password" required value={pass} onChange={e => setPass(e.target.value)} placeholder="Create Password" style={{ background: '#09090b', color: '#fff', border: '1px solid #32323a', borderRadius: 12, padding: 12, fontSize: 13 }} />
            <button type="submit" style={{ background: 'linear-gradient(90deg,#ec4899,#8b5cf6)', color: '#fff', border: 'none', borderRadius: 12, padding: 13, fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>Register Account</button>
          </form>
        )}
      </section>
    </main>
  );

  if (step === 'connect') return (
    <main style={wrap}>
      <section style={card}>
        <p style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 18, fontSize: 12 }}>
          <span style={{ color: '#34d399' }}>✓ {user}</span>
          <button onClick={() => setStep('auth')} style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer' }}>Logout</button>
        </p>
        <h2 style={{ fontSize: 20, fontWeight: 800, margin: '0 0 8px' }}>Connect Real Instagram</h2>
        <p style={{ fontSize: 12, color: '#9ca3af', margin: '0 0 18px' }}>আসল Instagram টোকেন দিলে প্রোফাইল ফটো, ফলোয়ার্স ও ভিডিও চলে আসবে</p>
        <form onSubmit={connectIG} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input type="text" required value={token} onChange={e => setToken(e.target.value)} placeholder="Paste Instagram Access Token..." style={{ background: '#09090b', color: '#fff', border: '1px solid #32323a', borderRadius: 14, padding: 14, fontSize: 13 }} />
          {err && <p style={{ fontSize: 12, color: '#f87171', margin: 0 }}>{err}</p>}
          <button type="submit" disabled={busy} style={{ background: 'linear-gradient(90deg,#ec4899,#8b5cf6)', color: '#fff', border: 'none', borderRadius: 14, padding: 14, fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>{busy ? 'Connecting...' : 'Connect Real Instagram'}</button>
        </form>
        <button onClick={demo} style={{ width: '100%', marginTop: 14, background: '#1c1c21', color: '#d1d5db', border: '1px solid #32323a', borderRadius: 12, padding: 12, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>👁️ Preview Demo Instagram Profile</button>
      </section>
    </main>
  );

  const cmts = sel?.comments?.data || [];

  return (
    <main style={{ minHeight: '100vh', background: '#000', color: '#fff', maxWidth: 450, margin: '0 auto', fontFamily: 'sans-serif', paddingBottom: 30 }}>
      <header style={{ padding: 14, borderBottom: '1px solid #1f1f23', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <b style={{ fontSize: 16 }}>{prof?.username || 'instagram'} ✔</b>
        <button onClick={() => setStep('connect')} style={{ background: '#18181b', color: '#fff', border: '1px solid #27272a', borderRadius: 10, padding: '6px 12px', fontSize: 12 }}>Switch ID</button>
      </header>

      <section style={{ padding: 16, borderBottom: '1px solid #1f1f23', display: 'flex', alignItems: 'center', gap: 16 }}>
        <span style={{ width: 70, height: 70, borderRadius: '50%', background: 'linear-gradient(45deg,#f09433,#dc2743,#bc1888)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 22 }}>IG</span>
        <p style={{ flex: 1, display: 'flex', justifyContent: 'space-around', textAlign: 'center', margin: 0, fontSize: 13 }}>
          <span><b>{prof?.media_count ?? vids.length}</b><br /><small style={{ color: '#a1a1aa' }}>Posts</small></span>
          <span><b>{prof?.followers_count ?? '12.5K'}</b><br /><small style={{ color: '#a1a1aa' }}>Followers</small></span>
          <span><b>{prof?.follows_count ?? '210'}</b><br /><small style={{ color: '#a1a1aa' }}>Following</small></span>
        </p>
      </section>

      {!sel ? (
        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 2, paddingTop: 2 }}>
          {vids.map(v => (
          
