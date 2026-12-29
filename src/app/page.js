'use client';
import React, { useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import Dashboard from '../../Dashboard';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://vhrcnhpekcathfqntrhh.supabase.co',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key'
);


export default function App() {
  const [step, setStep] = useState('auth');
  const [mode, setMode] = useState('register');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [user, setUser] = useState('');
  const [authErr, setAuthErr] = useState('');
  const [token, setToken] = useState('');
  const [prof, setProf] = useState(null);
  const [vids, setVids] = useState([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const handleRealAuth = async (e) => {
    e.preventDefault();
    setBusy(true);
    setAuthErr('');
    try {
      const res = mode === 'register'
        ? await supabase.auth.signUp({ email: email.trim(), password: pass })
        : await supabase.auth.signInWithPassword({ email: email.trim(), password: pass });

      if (res.error) {
        setAuthErr(res.error.message);
      } else {
        setUser(res.data?.user?.email || email.trim());
        setStep('connect');
      }
    } catch {
      setAuthErr('সাইন-আপ করতে সমস্যা হচ্ছে। আবার চেষ্টা করো।');
    }
    setBusy(false);
  };

  const handleOAuth = async (provider) => {
    setAuthErr('');
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: window.location.origin }
    });
    if (error) setAuthErr(provider.toUpperCase() + ' লগইন এখনো Supabase-এ অন করা হয়নি। নিচে Email দিয়ে Register করো!');
  };

  const demo = () => {
    setProf({ username: 'kazim_official', followers_count: '24.8K', follows_count: '185', media_count: 6 });
    setVids([
      { id: '1', like_count: 1420, bg: 'linear-gradient(135deg,#ec4899,#7e22ce)', comments: { data: [{ id: 'c1', username: 'ariful_islam', text: 'অসাধারণ হয়েছে ভাই ❤️' }] } },
      { id: '2', like_count: 3890, bg: 'linear-gradient(135deg,#f97316,#be123c)', comments: { data: [] } },
      { id: '3', like_count: 950, bg: 'linear-gradient(135deg,#2563eb,#4f46e5)', comments: { data: [] } }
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

  const wrap = { minHeight: '100vh', background: '#050505', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, fontFamily: 'sans-serif' };
  const card = { width: '100%', maxWidth: 390, background: '#111114', border: '1px solid #27272a', borderRadius: 28, padding: '30px 22px', textAlign: 'center' };

  if (step === 'dashboard') return <Dashboard profile={prof} videos={vids} onSwitch={() => setStep('connect')} />;

  if (step === 'connect') return (
    <div style={wrap}>
      <div style={card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 18, fontSize: 12 }}>
          <span style={{ color: '#34d399' }}>✓ {user}</span>
          <button onClick={() => setStep('auth')} style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer' }}>Logout</button>
        </div>
        <h2 style={{ fontSize: 20, fontWeight: 800, margin: '0 0 8px' }}>Connect Real Instagram</h2>
        <p style={{ fontSize: 12, color: '#9ca3af', margin: '0 0 18px' }}>আসল Instagram টোকেন দিলে প্রোফাইল, ফলোয়ার্স ও ভিডিও চলে আসবে</p>
        <form onSubmit={connectIG} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input type="text" required value={token} onChange={e => setToken(e.target.value)} placeholder="Paste Instagram Access Token..." style={{ background: '#09090b', color: '#fff', border: '1px solid #32323a', borderRadius: 14, padding: 14, fontSize: 13 }} />
          {err && <p style={{ fontSize: 12, color: '#f87171', margin: 0 }}>{err}</p>}
          <button type="submit" disabled={busy} style={{ background: 'linear-gradient(90deg,#ec4899,#8b5cf6)', color: '#fff', border: 'none', borderRadius: 14, padding: 14, fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>{busy ? 'Connecting...' : 'Connect Real Instagram'}</button>
        </form>
        <button onClick={demo} style={{ width: '100%', marginTop: 14, background: '#1c1c21', color: '#d1d5db', border: '1px solid #32323a', borderRadius: 12, padding: 12, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>👁️ Preview Demo Instagram Profile</button>
      </div>
    </div>
  );

  return (
    <div style={wrap}>
      <div style={card}>
        <div style={{ width: 62, height: 62, borderRadius: 18, background: 'linear-gradient(45deg,#f09433,#dc2743,#bc1888)', margin: '0 auto 14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>✦</div>
        <h1 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 6px' }}>InstaAI Studio</h1>
        <p style={{ fontSize: 12, color: '#9ca3af', margin: '0 0 22px' }}>Smart AI Auto-Reply & Comment Manager</p>

        <button onClick={() => handleOAuth('google')} style={{ width: '100%', background: '#fff', color: '#111', border: 'none', borderRadius: 15, padding: 15, fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, cursor: 'pointer', marginBottom: 12 }}>
          <b style={{ color: '#EA4335', fontSize: 19 }}>G</b> Sign up with Gmail
        </button>

        <button onClick={() => handleOAuth('facebook')} style={{ width: '100%', background: '#1877F2', color: '#fff', border: 'none', borderRadius: 15, padding: 15, fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, cursor: 'pointer', marginBottom: 16 }}>
          <b style={{ fontSize: 20 }}>f</b> Continue with Facebook
        </button>

        <p style={{ fontSize: 11, color: '#71717a', margin: '12px 0' }}>— OR REAL EMAIL REGISTER / LOGIN —</p>

        <form onSubmit={handleRealAuth} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter Real Email Address" style={{ background: '#09090b', color: '#fff', border: '1px solid #32323a', borderRadius: 12, padding: 12, fontSize: 13 }} />
          <input type="password" required minLength={6} value={pass} onChange={e => setPass(e.target.value)} placeholder="Password (min 6 chars)" style={{ background: '#09090b', color: '#fff', border: '1px solid #32323a', borderRadius: 12, padding: 12, fontSize: 13 }} />
          {authErr && <p style={{ fontSize: 11, color: '#f87171', margin: 0 }}>{authErr}</p>}
          <button type="submit" disabled={busy} style={{ background: 'linear-gradient(90deg,#ec4899,#8b5cf6)', color: '#fff', border: 'none', borderRadius: 12, padding: 13, fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
            {busy ? 'Please wait...' : mode === 'register' ? 'Register Real Account' : 'Sign In'}
          </button>
        </form>

        <button onClick={() => setMode(mode === 'register' ? 'login' : 'register')} style={{ background: 'none', border: 'none', color: '#a1a1aa', fontSize: 12, marginTop: 12, cursor: 'pointer' }}>
          {mode === 'register' ? 'Already have an account? Sign In' : 'Need an account? Register'}
        </button>
      </div>
    </div>
  );
}
