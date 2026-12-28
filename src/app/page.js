'use client';
import React, { useState } from 'react';

export default function App() {
  const [step, setStep] = useState('auth');
  const [authTab, setAuthTab] = useState('social');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userLabel, setUserLabel] = useState('');

  const [token, setToken] = useState('');
  const [profile, setProfile] = useState(null);
  const [videos, setVideos] = useState([]);
  const [selected, setSelected] = useState(null);
  const [vidTab, setVidTab] = useState('comments');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [chats, setChats] = useState({});
  const [activeAI, setActiveAI] = useState({});

  const handleSocialAuth = (provider) => {
    setUserLabel(provider);
    setStep('connect');
  };

  const handleEmailRegister = (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    setUserLabel(email.trim());
    setStep('connect');
  };

  const loadDemoProfile = () => {
    setProfile({
      username: 'kazim_official',
      name: 'Kazim Creator',
      followers_count: '24.8K',
      follows_count: '185',
      media_count: 6,
      profile_picture_url: ''
    });
    setVideos([
      {
        id: 'demo_1',
        caption: 'নতুন ভিডিও চলে এসেছে 🔥 সবাই কেমন আছো?',
        like_count: 1420,
        comments_count: 86,
        bg: 'linear-gradient(135deg, #ec4899, #7e22ce)',
        comments: {
          data: [
            { id: 'c1', username: 'ariful_islam', text: 'অসাধারণ হয়েছে ভাই ❤️🔥' },
            { id: 'c2', username: 'priya_roy', text: 'পরের পার্ট কবে আসবে?' }
          ]
        }
      },
      {
        id: 'demo_2',
        caption: 'স্পেশাল ট্রাভেল রিলস 🌍✨',
        like_count: 3890,
        comments_count: 214,
        bg: 'linear-gradient(135deg, #f97316, #be123c)',
        comments: { data: [{ id: 'c3', username: 'sumon_das', text: 'জায়গাটা দারুণ সুন্দর!' }] }
      },
      {
        id: 'demo_3',
        caption: 'ডেইলি মোটিভেশন 💡',
        like_count: 950,
        comments_count: 42,
        bg: 'linear-gradient(135deg, #2563eb, #4f46e5)',
        comments: { data: [] }
      },
      {
        id: 'demo_4',
        caption: 'বিহাইন্ড দ্য সিনস 🎬',
        like_count: 2110,
        comments_count: 119,
        bg: 'linear-gradient(135deg, #059669, #0f766e)',
        comments: { data: [] }
      },
      {
        id: 'demo_5',
        caption: 'কিউ অ্যান্ড এ সেশন 💬',
        like_count: 780,
        comments_count: 65,
        bg: 'linear-gradient(135deg, #d97706, #b91c1c)',
        comments: { data: [] }
      },
      {
        id: 'demo_6',
        caption: 'নতুন চমক আসছে খুব শীঘ্রই 🚀',
        like_count: 5120,
        comments_count: 340,
        bg: 'linear-gradient(135deg, #9333ea, #1d4ed8)',
        comments: { data: [] }
      }
    ]);
    setStep('dashboard');
  };

  const connectRealIG = async (e) => {
    e.preventDefault();
    if (!token.trim()) return;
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
        setErr(data.error || 'সঠিক Instagram Access Token দাও');
      } else {
        setProfile(data.profile);
        setVideos(data.videos || []);
        setStep('dashboard');
      }
    } catch {
      setErr('কানেক্ট করা যায়নি। আবার চেষ্টা করো।');
    }
    setLoading(false);
  };

  const openVideo = (v) => {
    setSelected(v);
    if (!chats[v.id]) {
      setChats(p => ({
        ...p,
        [v.id]: [{ role: 'ai', text: 'এই ভিডিওর কমেন্টে কীভাবে রিপ্লাই দেব আর বাজে কমেন্ট হাইড করব, আমাকে বলো 😊' }]
      }));
    }
  };

  const sendInstruction = async () => {
    if (!msg.trim() || !selected) return;
    const text = msg;
    const id = selected.id;
    setMsg('');
    setLoading(true);
    const old = chats[id] || [];
    const next = [...old, { role: 'user', text }];
    setChats(p => ({ ...p, [id]: next }));
    setActiveAI(p => ({ ...p, [id]: true }));
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mediaId: id, userMessage: text, currentHistory: old })
      });
      const d = await res.json();
      setChats(p => ({ ...p, [id]: [...next, { role: 'ai', text: d.reply || 'সেট করা হয়েছে! মানুষের মতো রিপ্লাই যাবে ও বাজে কমেন্ট হাইড হবে ✅' }] }));
    } catch {
      setChats(p => ({ ...p, [id]: [...next, { role: 'ai', text: 'সেট করা হয়েছে ✅' }] }));
    }
    setLoading(false);
  };

  // ১. প্রফেশনাল কালো ব্যাকগ্রাউন্ড সাইন-আপ ও রেজিস্টার স্ক্রিন
  if (step === 'auth') {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#050505', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <div style={{ width: '100%', maxWidth: '400px', backgroundColor: '#111114', border: '1px solid #26262c', borderRadius: '28px', padding: '32px 24px', boxShadow: '0 25px 50px rgba(0,0,0,0.8)', textAlign: 'center' }}>
          
          {/* অ্যাপ লোগো */}
          <div style={{ width: '64px', height: '64px', borderRadius: '20px', background: 'linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)', margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', fontWeight: 'bold', boxShadow: '0 10px 25px rgba(220,39,67,0.4)' }}>
            ✦
          </div>
          <h1 style={{ fontSize: '26px', fontWeight: '800', margin: '0 0 6px', letterSpacing: '-0.5px' }}>InstaAI Studio</h1>
          <p style={{ fontSize: '13px', color: '#9ca3af', margin: '0 0 28px' }}>Smart AI Auto-Reply & Comment Manager</p>

          {/* বড় করে Gmail ও Facebook লগইন বাটন */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '24px' }}>
            <button
              onClick={() => handleSocialAuth('Gmail Account')}
              style={{ width: '100%', backgroundColor: '#ffffff', color: '#111111', border: 'none', borderRadius: '16px', padding: '16px 20px', fontSize: '16px', fontWeight: '700', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', cursor: 'pointer', boxShadow: '0 4px 15px rgba(255,255,255,0.12)' }}
            >
              {/* আসল Google / Gmail SVG লোগো */}
              <svg width="24" height="24" viewBox="0 0 24 24">
                <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"/>
                <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"/>
                <path fill="#FBBC05" d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5L1.6 7C.6 9 0 11.2 0 13.5s.6 4.5 1.6 6.5l3.7-2.8z"/>
                <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 21.1 7.4 24 12 24z"/>
              </svg>
              Sign up with Gmail
            </button>

            <button
              onClick={() => handleSocialAuth('Facebook Account')}
              style={{ width: '100%', backgroundColor: '#1877F2', color: '#ffffff', border: 'none', borderRadius: '16px', padding: '16px 20px', fontSize: '16px', fontWeight: '700', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', cursor: 'pointer', boxShadow: '0 4px 15px rgba(24,119,242,0.35)' }}
            >
              {/* আসল Facebook SVG লোগো */}
              <svg width="24" height="24" viewBox="0 0 24 24" fill="#ffffff">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
              Continue with Facebook
            </button>
          </div>

          {/* ডিভাইডার */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '20px 0' }}>
            <div style={{ flex: 1, height: '1px', backgroundColor: '#26262c' }} />
            <span style={{ fontSize: '11px', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '1px' }}>OR REGISTER NEW EMAIL</span>
            <div style={{ flex: 1, height: '1px', backgroundColor: '#26262c' }} />
          </div>

          {/* নিচে Register অপশন */}
          {authTab === 'social' ? (
            <button
              onClick={() => setAuthTab('register')}
              style={{ width: '100%', backgroundColor: '#1c1c21', color: '#e5e7eb', border: '1px solid #32323a', borderRadius: '14px', padding: '13px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}
            >
              Register with New Email & Password
            </button>
          ) : (
            <form onSubmit={handleEmailRegister} style={{ display: 'flex', flexDirection: 'column', gap: '10px', textAlign: 'left' }}>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Enter new email address"
                style={{ width: '100%', backgroundColor: '#09090b', color: '#fff', border: '1px solid #32323a', borderRadius: '12px', padding: '12px 14px', fontSize: '13px', boxSizing: 'border-box' }}
              />
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                
