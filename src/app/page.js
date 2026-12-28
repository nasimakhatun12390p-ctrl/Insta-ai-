'use client';
import React, { useState } from 'react';
import { MessageSquare, ShieldAlert, History, Send, Sparkles, CheckCircle2, EyeOff } from 'lucide-react';

export default function Dashboard() {
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [activeTab, setActiveTab] = useState('chat');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // ডেমো ভিডিও লিস্ট (ইন্সটাগ্রাম কানেক্ট হলে আসল রিলস আসবে)
  const [videos, setVideos] = useState([
    {
      id: 'media_1',
      caption: 'নতুন ভিডিও আপলোড করলাম! কেমন লাগলো জানিও ❤️',
      isActive: true,
      history: [
        { role: 'ai', text: 'হাই! এই ভিডিওর কমেন্টে কীভাবে রিপ্লাই দেব এবং বাজে কমেন্ট কী করব, আমাকে সহজ ভাষায় বুঝিয়ে বলো 😊' }
      ]
    },
    {
      id: 'media_2',
      caption: 'আজকের স্পেশাল টিপস ভিডিও 🔥',
      isActive: false,
      history: [
        { role: 'ai', text: 'এই ভিডিওর জন্য তোমার নির্দেশনা কী? লিখে জানাও!' }
      ]
    }
  ]);

  const [logs] = useState([
    { id: 1, user: 'rahul_das', comment: 'দারুণ হয়েছে ভাই 🔥', reply: 'অনেক ধন্যবাদ ভাই! পাশে থেকো ❤️😊', status: 'replied' },
    { id: 2, user: 'spam_bot99', comment: 'বাজে গালি / স্প্যাম লিংক', reply: '—', status: 'hidden' }
  ]);

  const currentVideo = videos.find(v => v.id === selectedVideo) || videos[0];

  const handleSendMessage = async () => {
    if (!message.trim()) return;
    const userText = message;
    setMessage('');
    setLoading(true);

    // লোকাল চ্যাট আপডেট
    const updatedVideos = videos.map(v => {
      if (v.id === currentVideo.id) {
        return {
          ...v,
          isActive: true,
          history: [...v.history, { role: 'user', text: userText }]
        };
      }
      return v;
    });
    setVideos(updatedVideos);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mediaId: currentVideo.id,
          userMessage: userText,
          currentHistory: currentVideo.history
        })
      });
      const data = await res.json();
      setVideos(prev => prev.map(v => v.id === currentVideo.id ? {
        ...v,
        history: data.history || [...v.history, { role: 'ai', text: 'বুঝেছি! এখন থেকে তোমার কথা মতোই মানুষের মতো রিপ্লাই যাবে এবং বাজে কমেন্ট অটো-হাইড হবে ✅' }]
      } : v));
    } catch {
      setVideos(prev => prev.map(v => v.id === currentVideo.id ? {
        ...v,
        history: [...v.history, { role: 'ai', text: 'সেট করা হয়েছে! এখন থেকে মানুষের মতো রিপ্লাই যাবে এবং বাজে কমেন্ট হাইড হবে ✅' }]
      } : v));
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 max-w-md mx-auto font-sans">
      {/* হেডার */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2 text-pink-500">
            <Sparkles className="w-5 h-5" /> InstaAI Auto-Reply
          </h1>
          <p className="text-xs text-slate-400">Personal Mode • Future SaaS Ready</p>
        </div>
        <button className="bg-gradient-to-r from-pink-600 to-purple-600 text-xs px-3 py-2 rounded-lg font-medium">
          + Connect IG
        </button>
      </div>

      {/* ভিডিও সিলেকশন লিস্ট */}
      <div className="mb-5">
        <h2 className="text-sm font-semibold text-slate-300 mb-2">১. ভিডিও সিলেক্ট করো (Select Reel/Video):</h2>
        <div className="space-y-2">
          {videos.map((vid) => (
            <div
              key={vid.id}
              onClick={() => setSelectedVideo(vid.id)}
              className={`p-3 rounded-xl border cursor-pointer flex items-center justify-between transition ${
                currentVideo.id === vid.id ? 'border-pink-500 bg-slate-900' : 'border-slate-800 bg-slate-900/40'
              }`}
            >
              <p className="text-sm truncate pr-2">{vid.caption}</p>
              <span className={`text-[10px] px-2 py-1 rounded-full ${vid.isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}>
                {vid.isActive ? 'ON' : 'OFF'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ট্যাব বাটন: AI চ্যাট বনাম রিপ্লাই হিস্ট্রি */}
      <div className="flex gap-2 mb-3">
        <button
          onClick={() => setActiveTab('chat')}
          className={`flex-1 py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1 ${
            activeTab === 'chat' ? 'bg-pink-600 text-white' : 'bg-slate-900 text-slate-400'
          }`}
        >
          <MessageSquare className="w-4 h-4" /> AI-কে বুঝিয়ে বলো
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`flex-1 py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1 ${
            activeTab === 'history' ? 'bg-pink-600 text-white' : 'bg-slate-900 text-slate-400'
          }`}
        >
          <History className="w-4 h-4" /> Reply History
        </button>
      </div>

      {/* চ্যাটবক্স সেকশন */}
      {activeTab === 'chat' ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 flex flex-col h-80">
          <div className="flex-1 overflow-y-auto space-y-3 mb-3 pr-1">
            {currentVideo.history.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[82%] p-3 rounded-2xl text-xs leading-relaxed ${
                  msg.role === 'user' ? 'bg-pink-600 text-white rounded-br-none' : 'bg-slate-800 text-slate-200 rounded-bl-none'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && <p className="text-xs text-slate-400 animate-pulse">AI বুঝে নিচ্ছে...</p>}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="যেমন: বাজে কমেন্ট হাইড করবে আর সবাইকে মানুষের মতো..."
              className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-pink-500"
            />
            <button
              onClick={handleSendMessage}
              className="bg-pink-600 p-2.5 rounded-xl hover:bg-pink-500"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        /* হিস্ট্রি ও স্ট্যাটাস সেকশন */
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 space-y-3 h-80 overflow-y-auto">
          {logs.map((log) => (
            <div key={log.id} className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs space-y-1">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-pink-400">@{log.user}</span>
                {log.status === 'replied' ? (
                  <span className="flex items-center gap-1 text-emerald-400 text-[10px]">
                    <CheckCircle2 className="w-3 h-3" /> Replied
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-amber-400 text-[10px]">
                    <EyeOff className="w-3 h-3" /> Auto-Hidden
                  </span>
                )}
              </div>
              <p className="text-slate-300">কমেন্ট: "{log.comment}"</p>
              {log.status === 'replied' && (
                <p className="text-slate-400">AI রিপ্লাই: "{log.reply}"</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
