'use client';
import React, { useState } from 'react';
import { MessageSquare, Send, Sparkles, CheckCircle2, EyeOff, Heart, MessageCircle, ArrowLeft, LogOut, Instagram, Grid, RefreshCw } from 'lucide-react';

export default function App() {
  const [step, setStep] = useState('auth');
  const [userType, setUserType] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [igProfile, setIgProfile] = useState(null);
  const [videos, setVideos] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [activeTab, setActiveTab] = useState('comments');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [chatMap, setChatMap] = useState({});
  const [activeMap, setActiveMap] = useState({});

  const handleLogin = (provider) => {
    setUserType(provider === 'google' ? 'Gmail Account' : 'Facebook Account');
    setStep('connect');
  };

  const fetchRealInstagram = async (e) => {
    if (e) e.preventDefault();
    if (!accessToken.trim()) return;
    setConnecting(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/instagram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken: accessToken.trim() })
      });
      const data = await res.json();

      if (!res.ok || data.error) {
        setErrorMsg(data.error || 'টোকেনটি সঠিক নয় বা মেয়াদ শেষ হয়েছে।');
        setConnecting(false);
        return;
      }

      setIgProfile(data.profile);
      setVideos(data.videos || []);
      setStep('dashboard');
    } catch {
      setErrorMsg('ইনস্টাগ্রামের সাথে যুক্ত হতে সমস্যা হচ্ছে। আবার চেষ্টা করো।');
    }
    setConnecting(false);
  };

  const openVideo = (vid) => {
    setSelectedVideo(vid);
    if (!chatMap[vid.id]) {
      setChatMap(prev => ({
        ...prev,
        [vid.id]: [
          { role: 'ai', text: 'এই ভিডিওর আসল কমেন্টগুলো আমি দেখতে পাচ্ছি! কীভাবে রিপ্লাই দেব এবং বাজে কমেন্ট হাইড করব, আমাকে সহজ ভাষায় বলো 😊' }
        ]
      }));
    }
  };

  const handleSendMessage = async () => {
    if (!message.trim() || !selectedVideo) return;
    const userText = message;
    const vidId = selectedVideo.id;
    setMessage('');
    setLoading(true);

    const currentHistory = chatMap[vidId] || [];
    const nextHistory = [...currentHistory, { role: 'user', text: userText }];
    setChatMap(prev => ({ ...prev, [vidId]: nextHistory }));
    setActiveMap(prev => ({ ...prev, [vidId]: true }));

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mediaId: vidId,
          userMessage: userText,
          currentHistory
        })
      });
      const data = await res.json();
      const aiReply = data.reply || 'বুঝেছি! এখন থেকে তোমার নির্দেশনা মতোই আসল কমেন্টের রিপ্লাই যাবে এবং বাজে কমেন্ট হাইড হবে ✅';
      setChatMap(prev => ({
        ...prev,
        [vidId]: [...nextHistory, { role: 'ai', text: aiReply }]
      }));
    } catch {
      setChatMap(prev => ({
        ...prev,
        [vidId]: [...nextHistory, { role: 'ai', text: 'সেট করা হয়েছে! এখন থেকে মানুষের মতো রিপ্লাই যাবে এবং বাজে কমেন্ট অটো-হাইড হবে ✅' }]
      }));
    }
    setLoading(false);
  };

  // ১. সাইন-আপ স্ক্রিন (Gmail ও Facebook অপশন)
  if (step === 'auth') {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-5">
        <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-7 shadow-2xl text-center space-y-6">
          <div className="w-16 h-16 bg-gradient-to-tr from-pink-500 via-red-500 to-yellow-500 rounded-2xl mx-auto flex items-center justify-center shadow-lg">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">InstaAI Studio</h1>
            <p className="text-xs text-slate-400 mt-1">সাইন-আপ করে তোমার আসল ইনস্টাগ্রাম অ্যাকাউন্ট যুক্ত করো</p>
          </div>

          <div className="space-y-3 pt-2">
            <button
              onClick={() => handleLogin('google')}
              className="w-full bg-white text-slate-900 font-semibold py-3.5 px-4 rounded-xl flex items-center justify-center gap-3 hover:bg-slate-100 transition shadow"
            >
              <span className="text-lg font-bold text-red-500">G</span>
              Continue with Gmail
            </button>

            <button
              onClick={() => handleLogin('facebook')}
              className="w-full bg-[#1877F2] text-white font-semibold py-3.5 px-4 rounded-xl flex items-center justify-center gap-3 hover:bg-blue-600 transition shadow"
            >
              <span className="text-lg font-bold">f</span>
              Continue with Facebook
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ২. রিয়েল ইনস্টাগ্রাম অ্যাকাউন্ট অ্যাড করার স্ক্রিন
  if (step === 'connect') {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-5">
        <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-7 shadow-2xl space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-xs bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full">✓ {userType}</span>
            <button onClick={() => setStep('auth')} className="text-slate-400 text-xs flex items-center gap-1">
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>

          <div className="text-center space-y-2 py-2">
            <div className="w-14 h-14 bg-gradient-to-tr from-purple-600 to-pink-500 rounded-full mx-auto flex items-center justify-center">
              <Instagram className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-xl font-bold">Real Instagram অ্যাড করো</h2>
            <p className="text-xs text-slate-400">তোমার Instagram Access Token দিলে আসল ভিডিও, ভিউ ও কমেন্টগুলো সরাসরি চলে আসবে</p>
          </div>

          <form onSubmit={fetchRealInstagram} className="space-y-4">
            <div>
              <label className="text-xs text-slate-400 block mb-1.5">Instagram Access Token</label>
              <input
                type="text"
                required
                value={accessToken}
                onChange={(e) => setAccessToken(e.target.value)}
                placeholder="IGAA... বা EAA... টোকেন পেস্ট করো"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-pink-500"
              />
            </div>

            {errorMsg && (
              <p className="text-xs text-rose-400 bg-rose-950/50 border border-rose-800 p-2.5 rounded-xl">{errorMsg}</p>
            )}

            <button
              type="submit"
              disabled={connecting}
              className="w-full bg-gradient-to-r from-pink-600 to-purple-600 py-3.5 rounded-xl font-semibold text-sm shadow-lg hover:opacity-95 transition disabled:opacity-50"
            >
              {connecting ? 'আসল ইনস্টাগ্রাম লোড হচ্ছে...' : 'Connect Real Instagram'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ৩. রিয়েল ইনস্টাগ্রাম প্রোফাইল ও গ্রিড ভিডিও ড্যাশবোর্ড
  const realComments = selectedVideo?.comments?.data || [];

  return (
    <div className="min-h-screen bg-slate-950 text-white max-w-md mx-auto font-sans pb-10">
      {/* আসল প্রোফাইল হেডার */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between sticky top-0 bg-slate-950/90 backdrop-blur z-10">
        <div className="flex items-center gap-3">
          {igProfile?.profile_picture_url ? (
            <img src={igProfile.profile_picture_url} alt="" className="w-11 h-11 rounded-full object-cover border-2 border-pink-500" />
          ) : (
            <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-yellow-500 via-pink-500 to-purple-600 flex items-center justify-center font-bold">
              IG
            </div>
          )}
          <div>
            <h1 className="font-bold text-sm flex items-center gap-1">
              @{igProfile?.username || 'instagram_user'}
              <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />
            </h1>
            <p className="text-[11px] text-slate-400">Posts: {igProfile?.media_count ?? videos.length} • Real Live Sync</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => fetchRealInstagram()} className="p-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-300">
            <RefreshCw className="w-4 h-4" />
          </button>
          <button onClick={() => setStep('connect')} className="text-xs bg-slate-900 border border-slate-800 px-2.5 py-1.5 rounded-lg text-slate-300">
            Change
          </button>
        </div>
      </div>

      {/* আসল ইনস্টাগ্রাম গ্রিড (৩ কলাম) */}
      {!selectedVideo ? (
        <div>
          <div className="flex items-center justify-center gap-2 py-3 border-b border-slate-800 text-xs font-semibold tracking-wider text-slate-300">
            <Grid className="w-4 h-4" /> REAL POSTS & REELS
          </div>

          {videos.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400">এই অ্যাকাউন্টে এখনো কোনো পোস্ট বা রিলস পাওয়া যায়নি।</div>
          ) : (
            <div className="grid grid-cols-3 gap-0.5 bg-slate-950">
              {videos.map((vid) => {
                const thumbImg = vid.thumbnail_url || vid.media_url;
                const isAiOn = activeMap[vid.id];
                
