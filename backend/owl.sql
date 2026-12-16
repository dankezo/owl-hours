-- Owl Hours. Apply once as project owner to a dedicated Supabase project.
-- Enable Supabase Cron (pg_cron) before applying.
begin;
create schema if not exists owl_private;
revoke all on schema owl_private from public,anon,authenticated;
create table owl_private.votes(
  week date not null,
  voter uuid references auth.users(id) on delete cascade not null,
  choice smallint not null check (choice between 0 and 2),
  primary key(week,voter)
);
create table owl_private.reports(
  week date primary key,
  pct integer[] not null
);
alter table owl_private.votes enable row level security;
alter table owl_private.reports enable row level security;
revoke all on all tables in schema owl_private from public,anon,authenticated;

create function owl_private.member_id(fresh boolean)
returns uuid language plpgsql security definer set search_path='' as $$
declare
  u uuid:=auth.uid();
begin
  if u is null or not exists (
    select 1 from auth.sessions s join auth.users a on s.user_id=a.id
    where s.id=(auth.jwt()->>'session_id')::uuid and s.user_id=u
      and a.email_confirmed_at is not null
      and (not fresh or s.created_at>=now()-interval '5 minutes')
  ) then raise exception 'Sign in again'; end if;
  return u;
end
$$;

create function public.owl_poll()
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  u uuid:=owl_private.member_id(false);
  w date:=date_trunc('week',now() at time zone 'UTC')::date;
begin
  return jsonb_build_object('week',w,
    'mine',(select choice from owl_private.votes where voter=u and week=w),
    'report',(select jsonb_build_object('week',week,'pct',pct)
              from owl_private.reports where week=w-7));
end
$$;

create function public.owl_vote(p_choice smallint, p_week date)
returns boolean language plpgsql security definer set search_path='' as $$
declare
  u uuid:=owl_private.member_id(false);
  w date:=date_trunc('week',clock_timestamp() at time zone 'UTC')::date;
begin
  if p_week is distinct from w then raise exception 'Reload the current poll'; end if;
  if p_choice is null then
    delete from owl_private.votes where voter=u and week=w;
  else
    insert into owl_private.votes(week,voter,choice) values(w,u,p_choice)
    on conflict(week,voter) do update set choice=excluded.choice;
  end if;
  return true;
end
$$;

create function public.owl_delete_me()
returns boolean language plpgsql security definer set search_path='' as $$
declare u uuid:=owl_private.member_id(true);
begin
  delete from auth.users where id=u;
  if not found then raise exception 'Account unavailable'; end if;
  return true;
end
$$;

create function owl_private.close_week()
returns void language plpgsql security definer set search_path='' as $$
declare w date:=date_trunc('week',clock_timestamp() at time zone 'UTC')::date;
begin
  -- Serialize snapshots and retire all closed votes, including suppressed weeks.
  lock table owl_private.votes in share row exclusive mode;
  insert into owl_private.reports(week,pct)
  select week,array[
    (5 * round(20.0 * count(*) filter(where choice=0)/count(*)))::int,
    (5 * round(20.0 * count(*) filter(where choice=1)/count(*)))::int,
    (5 * round(20.0 * count(*) filter(where choice=2)/count(*)))::int
  ] from owl_private.votes
  where week=w-7 group by week
  having count(*)>=50 and count(*) filter(where choice=0)>=5
    and count(*) filter(where choice=1)>=5 and count(*) filter(where choice=2)>=5
  on conflict(week) do nothing;
  delete from owl_private.votes where week<w;
  delete from owl_private.reports where week<w-7;
end
$$;
revoke all on all functions in schema owl_private from public,anon,authenticated;
revoke all on function public.owl_poll(),public.owl_vote(smallint,date),public.owl_delete_me() from public,anon,authenticated;
grant execute on function public.owl_poll(),public.owl_vote(smallint,date),public.owl_delete_me() to authenticated;
select cron.schedule('owl-week-close','15 0 * * *','select owl_private.close_week()');
notify pgrst,'reload schema';
commit;
