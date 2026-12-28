import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { createClient } from '@supabase/supabase-js';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export async function POST(req) {
  try {
    const { mediaId, userMessage, currentHistory = [] } = await req.json();

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `
তুমি একটি ইনস্টাগ্রাম কমেন্ট ম্যানেজমেন্ট ওয়েবসাইটের AI সহকারী। ইউজার তোমাকে এই ভিডিওর কমেন্টের রিপ্লাই কীভাবে দিতে হবে তা চ্যাটে বুঝিয়ে বলছে।
ইউজারের মেসেজ: "${userMessage}"

কাজ:
1. ইউজারের কথা বুঝে এই ভিডিওর জন্য একটি পরিষ্কার নির্দেশনা (instruction) তৈরি করো।
2. ইউজার কি বাজে বা গালি কমেন্ট হাইড করতে বলেছে? (true/false)।
3. ইউজারকে সহজ বাংলায় একটি মিষ্টি কনফার্মেশন রিপ্লাই দাও যে তুমি তার কথা বুঝেছো এবং সেট করে দিয়েছো।

শুধুমাত্র JSON ফরম্যাটে উত্তর দাও:
{
  "instruction": "সেট করা নির্দেশনা",
  "auto_hide": true,
  "reply": "ইউজারকে দেওয়া তোমার উত্তর"
}
`;

    const result = await model.generateContent(prompt);
    const cleanJson = result.response.text().replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleanJson);

    const updatedHistory = [
      ...currentHistory,
      { role: 'user', text: userMessage },
      { role: 'ai', text: parsed.reply }
    ];

    await supabase.from('video_settings').upsert({
      media_id: mediaId,
      ai_instruction: parsed.instruction,
      auto_hide_bad_comments: parsed.auto_hide,
      chat_history: updatedHistory,
      is_active: true,
      updated_at: new Date().toISOString()
    }, { onConflict: 'media_id' });

    return NextResponse.json({
      reply: parsed.reply,
      history: updatedHistory
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
