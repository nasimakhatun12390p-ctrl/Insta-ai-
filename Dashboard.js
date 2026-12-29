'use client';
import React, { useState } from 'react';

export default function Dashboard({ profile, videos, onSwitch }) {
  const [sel, setSel] = useState(null);
  const [tab, setTab] = useState('comments');
  const [msg, setMsg] = useState('');
  const [chats, setChats] = useState({});
  const [aiOn, setAiOn] = useState({});

  const openVid = (v) => {
    setSel(v);
    if (!chats[v.id]) {
      setChats(p => ({ ...p, [v.id]: [{ role: 'ai', text: 'এই ভিডিওর কমেন্টে কীভাবে রিপ্লাই দেব আর বাজে কমেন্ট হাইড করব, বলো 😊' }] }));
    }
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
    } catch {
      setChats(p => ({ ...p, [id]: [...next, { role: 'ai', text: 'সেট করা হয়েছে ✅' }] }));
    }
  };

  const cmts = sel?.comments?.data || [];

  return (
    <div style={{ minHeight: '100vh', background: '#000', color: '#fff', maxWidth: 450, margin: '0 auto', fontFamily: 'sans-serif', paddingBottom: 30 }}>
      <div style={{ padding: 14, borderBottom: '1px solid #1f1f23', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <b style={{ fontSize: 16 }}>{profile?.username || 'instagram'} ✔</b>
        <button onClick={onSwitch} style={{ background: '#18181b', color: '#fff', border: '1px solid #27272a', borderRadius: 10, padding: '6px 12px', fontSize: 12 }}>Switch ID</button>
      </div>

      <div style={{ padding: 16, borderBottom: '1px solid #1f1f23', display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(45deg,#f09433,#dc2743,#bc1888)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 22 }}>IG</div>
        <div style={{ flex: 1, display: 'flex', justifyContent: 'space-around', textAlign: 'center', fontSize: 13 }}>
          <div><b>{profile?.media_count ?? videos.length}</b><br /><span style={{ color: '#a1a1aa', fontSize: 11 }}>Posts</span></div>
          <div><b>{profile?.followers_count ?? '12.5K'}</b><br /><span style={{ color: '#a1a1aa', fontSize: 11 }}>Followers</span></div>
          <div><b>{profile?.follows_count ?? '210'}</b><br /><span style={{ color: '#a1a1aa', fontSize: 11 }}>Following</span></div>
        </div>
      </div>

      {!sel ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 2, paddingTop: 2 }}>
          {videos.map(v => (
            <div key={v.id} onClick={() => openVid(v)} style={{ position: 'relative', aspectRatio: '9/14', background: v.bg || '#18181b', cursor: 'pointer' }}>
              {(v.thumbnail_url || v.media_url) && <img src={v.thumbnail_url || v.media_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
              <span style={{ position: 'absolute', top: 6, right: 6, background: aiOn[v.id] ? '#10b981' : 'rgba(0,0,0,0.7)', color: aiOn[v.id] ? '#000' : '#fff', fontSize: 9, fontWeight: 800, padding: '2px 6px', borderRadius: 6 }}>{aiOn[v.id] ? 'AI ON' : 'SET AI'}</span>
              <span style={{ position: 'absolute', bottom: 6, left: 6, fontSize: 11, fontWeight: 700 }}>❤️ {v.like_count ?? 0}</span>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ padding: 16 }}>
          <button onClick={() => setSel(null)} style={{ background: '#18181b', color: '#fff', border: '1px solid #27272a', borderRadius: 10, padding: '8px 12px', fontSize: 12, marginBottom: 12 }}>← সব ভিডিওতে ফিরে যাও</button>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <button onClick={() => setTab('comments')} style={{ flex: 1, padding: 10, borderRadius: 10, border: 'none', fontWeight: 700, fontSize: 12, background: tab === 'comments' ? '#ec4899' : '#18181b', color: '#fff' }}>আসল কমেন্ট ({cmts.length})</button>
            <button onClick={() => setTab('chat')} style={{ flex: 1, padding: 10, borderRadius: 10, border: 'none', fontWeight: 700, fontSize: 12, background: tab === 'chat' ? '#ec4899' : '#18181b', color: '#fff' }}>AI-কে শেখাও</button>
          </div>
          {tab === 'comments' ? (
            <div style={{ background: '#111114', borderRadius: 16, padding: 12, minHeight: 200 }}>
              {cmts.length === 0 ? <p style={{ fontSize: 12, color: '#9ca3af', textAlign: 'center', paddingTop: 50 }}>এখনো কোনো কমেন্ট নেই।</p> : cmts.map(c => (
                <div key={c.id} style={{ background: '#09090b', borderRadius: 10, padding: 10, marginBottom: 8, fontSize: 13 }}>
                  <b style={{ color: '#f472b6' }}>@{c.username}</b><br />{c.text}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ background: '#111114', borderRadius: 16, padding: 12, display: 'flex', flexDirection: 'column', height: 260 }}>
              <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 10 }}>
                {(chats[sel.id] || []).map((m, i) => (
                  <div key={i} style={{ alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '82%', background: m.role === 'user' ? '#ec4899' : '#27272a', padding: '9px 12px', borderRadius: 14, fontSize: 13 }}>{m.text}</div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <input type="text" value={msg} onChange={e => setMsg(e.target.value)} placeholder="কীভাবে রিপ্লাই দেবে লেখো..." style={{ flex: 1, background: '#09090b', color: '#fff', border: '1px solid #32323a', borderRadius: 10, padding: 10, fontSize: 13 }} />
                <button onClick={send} style={{ background: '#ec4899', color: '#fff', border: 'none', borderRadius: 10, padding: '0 14px', fontWeight: 700 }}>Send</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
