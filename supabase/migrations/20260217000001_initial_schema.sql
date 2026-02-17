-- Drop old tables from previous project (if they exist)
drop table if exists public.seen_instagram_posts cascade;
drop table if exists public.instagram_events cascade;
drop table if exists public.monitored_instagram_accounts cascade;
drop table if exists public.church_website_events cascade;
drop table if exists public.monitored_church_websites cascade;

-- Drop tables that may exist from a prior version of this schema
drop table if exists public.scheduled_reminders cascade;
drop table if exists public.text_blasts cascade;
drop table if exists public.photos cascade;
drop table if exists public.reactions cascade;
drop table if exists public.comments cascade;
drop table if exists public.invitations cascade;
drop table if exists public.rsvps cascade;
drop table if exists public.events cascade;
drop table if exists public.profiles cascade;

-- Drop old trigger if exists
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();

-- Profiles (extends auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  display_name text not null,
  phone text,
  avatar_url text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone"
  on public.profiles for select using (true);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', 'User'),
    new.phone
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Events
create table public.events (
  id uuid default gen_random_uuid() primary key,
  slug text unique not null,
  host_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  description text,
  event_date date,
  start_time time,
  end_time time,
  location text,
  cover_image_path text,
  theme text default 'confetti' not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table public.events enable row level security;

create policy "Events are viewable by everyone"
  on public.events for select using (true);

create policy "Hosts can insert events"
  on public.events for insert with check (auth.uid() = host_id);

create policy "Hosts can update own events"
  on public.events for update using (auth.uid() = host_id);

create policy "Hosts can delete own events"
  on public.events for delete using (auth.uid() = host_id);

create index events_slug_idx on public.events (slug);
create index events_host_id_idx on public.events (host_id);

-- RSVPs
create table public.rsvps (
  id uuid default gen_random_uuid() primary key,
  event_id uuid references public.events(id) on delete cascade not null,
  guest_name text not null,
  phone text not null,
  user_id uuid references public.profiles(id) on delete set null,
  status text check (status in ('going', 'maybe', 'cant_go')) not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  unique (event_id, phone)
);

alter table public.rsvps enable row level security;

create policy "RSVPs are viewable by everyone"
  on public.rsvps for select using (true);

create policy "Anyone can insert RSVPs"
  on public.rsvps for insert with check (true);

create policy "Anyone can update RSVPs"
  on public.rsvps for update using (true);

-- Invitations
create table public.invitations (
  id uuid default gen_random_uuid() primary key,
  event_id uuid references public.events(id) on delete cascade not null,
  phone text not null,
  guest_name text,
  status text default 'pending' check (status in ('pending', 'sent', 'opened', 'responded')) not null,
  created_at timestamptz default now() not null,
  unique (event_id, phone)
);

alter table public.invitations enable row level security;

create policy "Invitations viewable by event host"
  on public.invitations for select using (
    exists (select 1 from public.events where events.id = invitations.event_id and events.host_id = auth.uid())
  );

create policy "Event hosts can insert invitations"
  on public.invitations for insert with check (
    exists (select 1 from public.events where events.id = invitations.event_id and events.host_id = auth.uid())
  );

create policy "Event hosts can update invitations"
  on public.invitations for update using (
    exists (select 1 from public.events where events.id = invitations.event_id and events.host_id = auth.uid())
  );

-- Comments
create table public.comments (
  id uuid default gen_random_uuid() primary key,
  event_id uuid references public.events(id) on delete cascade not null,
  author_name text not null,
  content text not null,
  content_type text default 'text' check (content_type in ('text', 'gif')) not null,
  created_at timestamptz default now() not null
);

alter table public.comments enable row level security;

create policy "Comments are viewable by everyone"
  on public.comments for select using (true);

create policy "Anyone can insert comments"
  on public.comments for insert with check (true);

-- Reactions
create table public.reactions (
  id uuid default gen_random_uuid() primary key,
  comment_id uuid references public.comments(id) on delete cascade not null,
  emoji text not null,
  reactor_name text not null,
  created_at timestamptz default now() not null
);

alter table public.reactions enable row level security;

create policy "Reactions are viewable by everyone"
  on public.reactions for select using (true);

create policy "Anyone can insert reactions"
  on public.reactions for insert with check (true);

-- Photos
create table public.photos (
  id uuid default gen_random_uuid() primary key,
  event_id uuid references public.events(id) on delete cascade not null,
  storage_path text not null,
  uploaded_by_name text not null,
  caption text,
  created_at timestamptz default now() not null
);

alter table public.photos enable row level security;

create policy "Photos are viewable by everyone"
  on public.photos for select using (true);

create policy "Anyone can insert photos"
  on public.photos for insert with check (true);

-- Text Blasts
create table public.text_blasts (
  id uuid default gen_random_uuid() primary key,
  event_id uuid references public.events(id) on delete cascade not null,
  sent_by uuid references public.profiles(id) on delete set null not null,
  message text not null,
  target_group text check (target_group in ('all', 'going', 'maybe', 'not_responded', 'cant_go')) not null,
  recipient_count integer default 0 not null,
  status text default 'sending' check (status in ('sending', 'sent', 'failed')) not null,
  created_at timestamptz default now() not null
);

alter table public.text_blasts enable row level security;

create policy "Text blasts viewable by event host"
  on public.text_blasts for select using (
    exists (select 1 from public.events where events.id = text_blasts.event_id and events.host_id = auth.uid())
  );

create policy "Event hosts can insert text blasts"
  on public.text_blasts for insert with check (
    exists (select 1 from public.events where events.id = text_blasts.event_id and events.host_id = auth.uid())
  );

create policy "Event hosts can update text blasts"
  on public.text_blasts for update using (
    exists (select 1 from public.events where events.id = text_blasts.event_id and events.host_id = auth.uid())
  );

-- Scheduled Reminders
create table public.scheduled_reminders (
  id uuid default gen_random_uuid() primary key,
  event_id uuid references public.events(id) on delete cascade not null,
  remind_at timestamptz not null,
  target_group text check (target_group in ('all', 'going', 'maybe')) not null,
  message text not null,
  status text default 'pending' check (status in ('pending', 'sent', 'cancelled')) not null,
  created_at timestamptz default now() not null
);

alter table public.scheduled_reminders enable row level security;

create policy "Reminders viewable by event host"
  on public.scheduled_reminders for select using (
    exists (select 1 from public.events where events.id = scheduled_reminders.event_id and events.host_id = auth.uid())
  );

create policy "Event hosts can manage reminders"
  on public.scheduled_reminders for insert with check (
    exists (select 1 from public.events where events.id = scheduled_reminders.event_id and events.host_id = auth.uid())
  );

create policy "Event hosts can update reminders"
  on public.scheduled_reminders for update using (
    exists (select 1 from public.events where events.id = scheduled_reminders.event_id and events.host_id = auth.uid())
  );

-- Storage buckets (ignore if already exist)
insert into storage.buckets (id, name, public) values ('event-covers', 'event-covers', true)
  on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('event-photos', 'event-photos', true)
  on conflict (id) do nothing;

-- Storage policies (drop and recreate to avoid conflicts)
drop policy if exists "Anyone can view event covers" on storage.objects;
drop policy if exists "Authenticated users can upload event covers" on storage.objects;
drop policy if exists "Anyone can view event photos" on storage.objects;
drop policy if exists "Anyone can upload event photos" on storage.objects;

create policy "Anyone can view event covers"
  on storage.objects for select using (bucket_id = 'event-covers');

create policy "Authenticated users can upload event covers"
  on storage.objects for insert with check (bucket_id = 'event-covers' and auth.role() = 'authenticated');

create policy "Anyone can view event photos"
  on storage.objects for select using (bucket_id = 'event-photos');

create policy "Anyone can upload event photos"
  on storage.objects for insert with check (bucket_id = 'event-photos');

-- Enable realtime
alter publication supabase_realtime add table public.rsvps;
alter publication supabase_realtime add table public.comments;
alter publication supabase_realtime add table public.reactions;
alter publication supabase_realtime add table public.photos;
