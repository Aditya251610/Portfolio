-- Projects, blog posts and contact messages. Anyone can read what is published; only a user in private.owners can change it.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table private.owners (
  user_id uuid primary key references auth.users(id) on delete cascade,
  must_change_password boolean not null default true
);
alter table private.owners enable row level security;

create or replace function public.owner_state() returns text
language sql stable security definer set search_path = '' as $$
  select case when o.must_change_password then 'change' else 'ready' end
  from private.owners o where o.user_id = (select auth.uid())
$$;

create or replace function private.is_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.owners o where o.user_id = (select auth.uid()) and not o.must_change_password)
$$;

create or replace function public.password_changed() returns void
language sql security definer set search_path = '' as $$
  update private.owners set must_change_password = false where user_id = (select auth.uid())
$$;

grant usage on schema private to authenticated;
grant execute on function private.is_owner() to authenticated;
revoke all on function public.owner_state() from public, anon;
revoke all on function public.password_changed() from public, anon;
grant execute on function public.owner_state() to authenticated;
grant execute on function public.password_changed() to authenticated;

create or replace function private.touch() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 1 and 60),
  summary text not null check (char_length(summary) between 1 and 240),
  features text[] not null default '{}',
  stack text not null default '',
  repo_url text check (repo_url is null or repo_url ~ '^https://'),
  live_url text check (live_url is null or live_url ~ '^https://'),
  live_label text,
  featured boolean not null default true,
  position integer not null default 0,
  bounty text not null default '',
  bounty_unit text not null default '',
  poster_line text not null default '',
  poster_note text not null default '',
  art jsonb,
  poster_lines text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index projects_order on public.projects (featured desc, position, created_at);
create trigger projects_touch before update on public.projects for each row execute function private.touch();

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 1 and 160),
  topic text not null default 'Notes',
  summary text not null default '',
  body text not null default '',
  cover_url text check (cover_url is null or cover_url ~ '^https://'),
  cover_alt text not null default '',
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index posts_order on public.posts (published, published_at desc);
create trigger posts_touch before update on public.posts for each row execute function private.touch();

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  subject text not null,
  body text not null,
  ip_hash text not null default '',
  created_at timestamptz not null default now()
);
create index messages_recent on public.messages (created_at desc);

alter table public.projects enable row level security;
alter table public.posts enable row level security;
alter table public.messages enable row level security;

revoke all on public.projects, public.posts, public.messages from anon, authenticated;
grant select on public.projects, public.posts to anon, authenticated;
grant insert, update, delete on public.projects, public.posts to authenticated;
grant select, delete on public.messages to authenticated;

create policy "anyone reads projects" on public.projects for select to anon, authenticated using (true);
create policy "owner adds projects" on public.projects for insert to authenticated with check ((select private.is_owner()));
create policy "owner edits projects" on public.projects for update to authenticated using ((select private.is_owner())) with check ((select private.is_owner()));
create policy "owner deletes projects" on public.projects for delete to authenticated using ((select private.is_owner()));

create policy "anyone reads published posts" on public.posts for select to anon using (published);
create policy "published posts, and drafts for the owner" on public.posts for select to authenticated using (published or (select private.is_owner()));
create policy "owner adds posts" on public.posts for insert to authenticated with check ((select private.is_owner()));
create policy "owner edits posts" on public.posts for update to authenticated using ((select private.is_owner())) with check ((select private.is_owner()));
create policy "owner deletes posts" on public.posts for delete to authenticated using ((select private.is_owner()));

create policy "owner reads messages" on public.messages for select to authenticated using ((select private.is_owner()));
create policy "owner deletes messages" on public.messages for delete to authenticated using ((select private.is_owner()));

-- the contact form writes through this, with limits, and can read nothing back
create or replace function public.send_message(p_email text, p_subject text, p_body text, p_ip_hash text default '')
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_email is null or p_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or char_length(p_email) > 200 then raise exception 'bad_email'; end if;
  if coalesce(char_length(trim(p_subject)), 0) not between 1 and 200 then raise exception 'bad_subject'; end if;
  if coalesce(char_length(trim(p_body)), 0) not between 1 and 5000 then raise exception 'bad_message'; end if;
  if (select count(*) from public.messages m where m.created_at > now() - interval '1 day') >= 200
     or (coalesce(p_ip_hash, '') <> '' and (select count(*) from public.messages m where m.ip_hash = p_ip_hash and m.created_at > now() - interval '1 hour') >= 5)
  then raise exception 'too_many'; end if;
  insert into public.messages (email, subject, body, ip_hash) values (trim(p_email), trim(p_subject), trim(p_body), left(coalesce(p_ip_hash, ''), 64));
end $$;
revoke all on function public.send_message(text, text, text, text) from public;
grant execute on function public.send_message(text, text, text, text) to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 4194304, array['image/webp', 'image/png', 'image/jpeg'])
on conflict (id) do nothing;
create policy "owner lists media" on storage.objects for select to authenticated using (bucket_id = 'media' and (select private.is_owner()));
create policy "owner uploads media" on storage.objects for insert to authenticated with check (bucket_id = 'media' and (select private.is_owner()));
create policy "owner deletes media" on storage.objects for delete to authenticated using (bucket_id = 'media' and (select private.is_owner()));
