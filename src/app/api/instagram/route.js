import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { accessToken } = await req.json();
    if (!accessToken) {
      return NextResponse.json({ error: 'Access Token প্রয়োজন' }, { status: 400 });
    }

    const graphBase = ['https://', 'graph.', 'https://instagram.com'].join('');

    const meRes = await fetch(
      `${graphBase}/me?fields=id,username,account_type,profile_picture_url,media_count&access_token=${accessToken}`
    );
    const profile = await meRes.json();

    if (profile.error) {
      return NextResponse.json({ error: profile.error.message }, { status: 400 });
    }

    const mediaRes = await fetch(
      `${graphBase}/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,like_count,comments_count,timestamp,comments{id,text,username,timestamp}&limit=24&access_token=${accessToken}`
    );
    const mediaData = await mediaRes.json();

    return NextResponse.json({
      profile,
      videos: mediaData.data || []
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
