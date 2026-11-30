-- Visitor feedback from the site's feedback popup. Anyone (signed in or not) can send it through submit_feedback();
-- nobody can read it through the API — read it in the Supabase dashboard (Table editor → feedback).
create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid references public.profiles(id) on delete set null,
  rating smallint check (rating between 1 and 5),
  message text check (char_length(message) <= 2000),
  email text check (char_length(email) <= 200),
  page text check (char_length(page) <= 300),
  lang text check (lang in ('az','en','ru')),
  source text not null default 'button' check (source in ('button','prompt')),
  ip_hash text,
  check (rating is not null or coalesce(btrim(message), '') <> '')
);
create index feedback_created on public.feedback(created_at desc);
create index feedback_ip_recent on public.feedback(ip_hash, created_at);

alter table public.feedback enable row level security;
-- No policies: the table is closed to anon/authenticated; writes go through the function below.

create or replace function public.submit_feedback(
  p_rating smallint, p_message text, p_email text, p_page text, p_lang text, p_source text default 'button'
) returns void language plpgsql security definer set search_path = '' as $$
declare
  v_ip text := split_part(coalesce((current_setting('request.headers', true)::json ->> 'x-forwarded-for'), ''), ',', 1);
  v_hash text := encode(extensions.digest(v_ip || ':ulduz-feedback', 'sha256'), 'hex');
  v_msg text := nullif(btrim(p_message), '');
  v_email text := nullif(btrim(p_email), '');
begin
  if p_rating is null and v_msg is null then raise exception 'empty_feedback'; end if;
  if v_email is not null and v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then v_email := null; end if;
  -- Simple spam guard: at most 5 messages per hour from one address.
  if (select count(*) from public.feedback where ip_hash = v_hash and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'too_many';
  end if;
  insert into public.feedback (user_id, rating, message, email, page, lang, source, ip_hash)
  values (auth.uid(), p_rating, left(v_msg, 2000), left(v_email, 200), left(p_page, 300),
          case when p_lang in ('az','en','ru') then p_lang end,
          case when p_source in ('button','prompt') then p_source else 'button' end, v_hash);
end; $$;

revoke execute on function public.submit_feedback(smallint, text, text, text, text, text) from public;
grant execute on function public.submit_feedback(smallint, text, text, text, text, text) to anon, authenticated;
