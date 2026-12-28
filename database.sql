create table profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  instagram_user_id text,
  instagram_username text,
  instagram_access_token text,
  plan_type text default 'free_trial',
  trial_ends_at timestamp with time zone default (now() + interval '30 days'),
  created_at timestamp with time zone default now()
);

create table video_settings (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade,
  media_id text unique not null,
  caption text,
  thumbnail_url text,
  is_active boolean default false,
  ai_instruction text default 'সবাইকে মানুষের মতো সহজ ভাষায় ইমোজি দিয়ে ন্যাচারাল রিপ্লাই দাও। বাজে বা গালি কমেন্ট হলে হাইড করে দাও।',
  auto_hide_bad_comments boolean default true,
  chat_history jsonb default '[]'::jsonb,
  updated_at timestamp with time zone default now()
);

create table comment_logs (
  id uuid default gen_random_uuid() primary key,
  media_id text not null,
  comment_id text unique not null,
  commenter_username text,
  comment_text text,
  ai_reply_text text,
  status text default 'replied',
  created_at timestamp with time zone default now()
);
