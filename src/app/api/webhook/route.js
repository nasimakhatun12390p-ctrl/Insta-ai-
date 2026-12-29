import { NextResponse } from 'next/server';

const VERIFY_TOKEN = 'kajim_ai_secret_2027';
const repliedComments = new Set();

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    return new Response(challenge, { status: 200 });
  }
  return new Response('Verification failed', { status: 403 });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const entry = body.entry?.[0];
    const change = entry?.changes?.[0]?.value;

    if (!change || !change.text || !change.id) {
      return NextResponse.json({ status: 'ignored' });
    }

    const commentId = change.id;
    const commentText = change.text;
    const commenterUsername = change.from?.username || '';
    const igAccountId = entry?.id;

    if (change.from?.id === igAccountId || repliedComments.has(commentId)) {
      return NextResponse.json({ status: 'skipped_self_or_duplicate' });
    }
    repliedComments.add(commentId);

    const igToken = process.env.INSTAGRAM_ACCESS_TOKEN;
    const geminiKey = process.env.GEMINI_API_KEY;

    if (!igToken || !geminiKey) {
      return NextResponse.json({ status: 'missing_keys' });
    }

    const gBase = ['generativelanguage', 'googleapis', 'com'].join('.');
    const geminiUrl = `https://${gBase}/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`;

    const aiRes = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `You are replying to an Instagram comment on behalf of creator Kazim. Reply naturally like a real friendly human in the same language (Bengali or English) as the comment. Keep it short, warm, and engaging (1-2 sentences max). Never sound like a robot.\nComment by @${commenterUsername}: "${commentText}"`
          }]
        }]
      })
    });

    const aiData = await aiRes.json();
    const replyText = aiData.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

    if (replyText) {
      const igBase = ['graph', 'instagram', 'com'].join('.');
      const igUrl = `https://${igBase}/v21.0/${commentId}/replies`;

      await fetch(igUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: replyText, access_token: igToken })
      });
    }

    return NextResponse.json({ status: 'replied', reply: replyText });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
