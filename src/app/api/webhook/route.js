import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { createClient } from '@supabase/supabase-js';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  if (mode === 'subscribe' && token === process.env.META_VERIFY_TOKEN) {
    return new Response(challenge, { status: 200 });
  }
  return new Response('Forbidden', { status: 403 });
}

export async function POST(req) {
  try {
    const body = await req.json();
    const entry = body.entry?.[0];
    const change = entry?.changes?.[0];

    if (change?.field === 'comments') {
      const val = change.value;
      const commentId = val.id;
      const commentText = val.text;
      const mediaId = val.media?.id;
      const username = val.from?.username;

      const { data: video } = await supabase
        .from('video_settings')
        .select('*, profiles(instagram_access_token, instagram_user_id)')
        .eq('media_id', mediaId)
        .single();

      if (!video || !video.is_active || val.from?.id === video.profiles.instagram_user_id) {
        return NextResponse.json({ status: 'ignored' });
      }

      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const prompt = `
তুমি একজন ইনস্টাগ্রাম ক্রিয়েটরের সহকারী। ইউজারের নির্দেশনা: "${video.ai_instruction}"
কমেন্টকারী (@${username}) লিখেছে: "${commentText}"

কাজ:
1. কমেন্টটি কি বাজে, গালি, অপমানজনক বা স্প্যাম? (হ্যাঁ হলে is_bad: true দাও)।
2. ভালো কমেন্ট হলে ইউজারের নির্দেশনা মেনে একদম আসল মানুষের মতো সহজ ও আন্তরিক ভাষায় সুন্দর ইমোজি দিয়ে ছোট রিপ্লাই লেখো।

শুধুমাত্র JSON ফরম্যাটে উত্তর দাও:
{"is_bad": true/false, "reply": "তোমার রিপ্লাই"}
`;

      const result = await model.generateContent(prompt);
      const cleanJson = result.response.text().replace(/```json|```/g, '').trim();
      const aiDecision = JSON.parse(cleanJson);
      const token = video.profiles.instagram_access_token;

      if (aiDecision.is_bad && video.auto_hide_bad_comments) {
        await fetch(`https://facebook.com{commentId}?hide=true&access_token=${token}`, {
          method: 'POST',
        });
        await supabase.from('comment_logs').insert({
          media_id: mediaId,
          comment_id: commentId,
          commenter_username: username,
          comment_text: commentText,
          status: 'hidden',
        });
      } else {
        await fetch(`https://facebook.com{commentId}/replies?message=${encodeURIComponent(aiDecision.reply)}&access_token=${token}`, {
          method: 'POST',
        });
        await supabase.from('comment_logs').insert({
          media_id: mediaId,
          comment_id: commentId,
          commenter_username: username,
          comment_text: commentText,
          ai_reply_text: aiDecision.reply,
          status: 'replied',
        });
      }
    }
    return NextResponse.json({ status: 'ok' });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
