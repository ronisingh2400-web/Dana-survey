create extension if not exists pgcrypto;

create table if not exists public.research_projects (
  id uuid primary key,
  name text not null,
  is_active boolean not null default false,
  max_responses integer not null default 35 check (max_responses between 1 and 10000),
  age_quota_enforced boolean not null default true,
  category_quotas jsonb not null default
    '{"mba":10,"college":5,"faculty":5,"general":10,"retailer":5}'::jsonb,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id)
);

insert into public.research_projects
  (id, name, is_active, max_responses, age_quota_enforced, category_quotas)
values ('00000000-0000-4000-8000-000000000001', 'DANA Initial Research — Bihar', true,
  35, true, '{"mba":10,"college":5,"faculty":5,"general":10,"retailer":5}'::jsonb)
on conflict (id) do nothing;

create table if not exists public.research_settings (
  id boolean primary key default true check (id),
  active_project_id uuid not null default '00000000-0000-4000-8000-000000000001'
    references public.research_projects(id),
  max_responses integer not null default 35 check (max_responses between 1 and 10000),
  is_open boolean not null default true,
  age_quota_enforced boolean not null default true,
  category_quotas jsonb not null default
    '{"mba":10,"college":5,"faculty":5,"general":10,"retailer":5}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

insert into public.research_settings (id, category_quotas, active_project_id)
values (true, '{"mba":10,"college":5,"faculty":5,"general":10,"retailer":5}'::jsonb,
  '00000000-0000-4000-8000-000000000001')
on conflict (id) do nothing;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.responses (
  respondent_id uuid primary key,
  project_id uuid not null references public.research_projects(id),
  respondent_type text not null check (respondent_type in ('consumer','retailer')),
  category text not null check (category in ('mba','college','faculty','general','retailer')),
  age_group text check (age_group in ('18-25','26-35','36-45','46-60')),
  answers jsonb not null,
  completed boolean not null default true check (completed),
  submitted_at timestamptz not null default now(),
  constraint response_category_type check (
    (category = 'retailer' and respondent_type = 'retailer' and age_group is null)
    or
    (category <> 'retailer' and respondent_type = 'consumer' and age_group is not null)
  )
);

create index if not exists responses_submitted_at_idx on public.responses (submitted_at desc);
create index if not exists responses_project_idx on public.responses (project_id, submitted_at desc);
create index if not exists responses_category_idx on public.responses (category);
create index if not exists responses_age_group_idx on public.responses (age_group);

create table if not exists public.settings_audit (
  id bigint generated always as identity primary key,
  changed_by uuid not null references auth.users(id),
  old_values jsonb not null,
  new_values jsonb not null,
  changed_at timestamptz not null default now()
);

create table if not exists public.response_audit (
  id bigint generated always as identity primary key,
  respondent_id uuid not null,
  changed_by uuid not null references auth.users(id),
  old_answers jsonb not null,
  new_answers jsonb not null,
  changed_at timestamptz not null default now()
);

create or replace function public.is_research_admin()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users where user_id = (select auth.uid())
  );
$$;

alter table public.research_settings enable row level security;
alter table public.research_projects enable row level security;
alter table public.admin_users enable row level security;
alter table public.responses enable row level security;
alter table public.settings_audit enable row level security;
alter table public.response_audit enable row level security;

create policy "admins read settings" on public.research_settings
  for select to authenticated using (public.is_research_admin());
create policy "admins read research projects" on public.research_projects
  for select to authenticated using (public.is_research_admin());
create policy "admins read their membership" on public.admin_users
  for select to authenticated using (user_id = (select auth.uid()));
create policy "admins read responses" on public.responses
  for select to authenticated using (public.is_research_admin());
create policy "admins read settings audit" on public.settings_audit
  for select to authenticated using (public.is_research_admin());
create policy "admins read response audit" on public.response_audit
  for select to authenticated using (public.is_research_admin());

revoke all on public.responses, public.research_settings, public.settings_audit,
  public.response_audit from anon, authenticated;
revoke all on public.research_projects from anon, authenticated;
revoke all on public.admin_users from anon, authenticated;
grant select on public.responses, public.research_settings,
  public.settings_audit, public.response_audit to authenticated;
grant select on public.research_projects to authenticated;
grant select on public.admin_users to authenticated;

create or replace function public.audit_response_correction()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  if new.respondent_id <> old.respondent_id
     or new.project_id <> old.project_id
     or new.category <> old.category
     or new.respondent_type <> old.respondent_type
     or new.age_group is distinct from old.age_group
     or new.submitted_at <> old.submitted_at
     or new.completed <> old.completed then
    raise exception 'Only response answers may be corrected';
  end if;
  if new.answers is distinct from old.answers then
    insert into public.response_audit (respondent_id, changed_by, old_answers, new_answers)
    values (old.respondent_id, (select auth.uid()), old.answers, new.answers);
  end if;
  return new;
end;
$$;

create trigger responses_audit_update
before update on public.responses
for each row execute function public.audit_response_correction();

create or replace function public.get_survey_status(p_project_id uuid default null)
returns jsonb
language plpgsql stable security definer
set search_path = ''
as $$
declare
  cfg public.research_settings%rowtype;
  project_key uuid;
  project_label text;
  project_created_at timestamptz;
  project_active boolean;
  project_limit integer;
  project_category_quotas jsonb;
  project_age_quota_enforced boolean;
  total_count integer;
  counts jsonb;
  ages jsonb;
begin
  select * into cfg from public.research_settings where id = true;
  project_key := coalesce(p_project_id, cfg.active_project_id);
  select name, created_at, is_active, max_responses, category_quotas, age_quota_enforced
    into project_label, project_created_at, project_active, project_limit, project_category_quotas, project_age_quota_enforced
    from public.research_projects where id = project_key;
  select count(*) into total_count from public.responses where completed and project_id = project_key;
  select coalesce(jsonb_object_agg(category, n), '{}'::jsonb) into counts
    from (select category, count(*)::integer n from public.responses where completed and project_id = project_key group by category) c;
  select coalesce(jsonb_object_agg(age_group, n), '{}'::jsonb) into ages
    from (select age_group, count(*)::integer n from public.responses
          where completed and age_group is not null and project_id = project_key group by age_group) a;
  return jsonb_build_object(
    'project_id', project_key,
    'project_name', project_label,
    'project_created_at', project_created_at,
    'is_active_project', coalesce(project_active, false),
    'total', total_count,
    'limit', project_limit,
    'remaining', greatest(project_limit - total_count, 0),
    'is_open', cfg.is_open and project_key = cfg.active_project_id and total_count < project_limit,
    'age_quota_enforced', project_age_quota_enforced,
    'category_quotas', project_category_quotas,
    'category_counts', counts,
    'age_quotas', '{"18-25":8,"26-35":8,"36-45":7,"46-60":7}'::jsonb,
    'age_counts', ages
  );
end;
$$;

create or replace function public.submit_research_response(
  p_respondent_id uuid,
  p_category text,
  p_age_group text,
  p_answers jsonb
)
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  cfg public.research_settings%rowtype;
  project_cfg public.research_projects%rowtype;
  response_count integer;
  category_count integer;
  age_count integer;
  required_keys text[];
  answer_key text;
  answer_value text;
  kind text;
begin
  if p_respondent_id is null or p_answers is null or jsonb_typeof(p_answers) <> 'object'
     or octet_length(p_answers::text) > 30000 then
    raise exception 'Please complete all required fields.';
  end if;
  if p_category is null or p_category not in ('mba','college','faculty','general','retailer') then
    raise exception 'Choose a valid respondent category.';
  end if;
  if p_category = 'retailer' then
    if p_age_group is not null then raise exception 'Retailer responses do not use an age group.'; end if;
    kind := 'retailer';
    required_keys := array['products','brands','complaints','terms','requirements'];
  else
    if p_age_group is null or p_age_group not in ('18-25','26-35','36-45','46-60') then
      raise exception 'Choose a valid consumer age group.';
    end if;
    kind := 'consumer';
    required_keys := array['products','sources','problems','frequency','pack_size','price','try_new','try_reason','repeat_buy','repeat_factors'];
  end if;
  foreach answer_key in array required_keys loop
    if jsonb_typeof(p_answers -> answer_key) is distinct from 'string' then
      raise exception 'Answers must be plain text.';
    end if;
    answer_value := btrim(coalesce(p_answers ->> answer_key, ''));
    if answer_value = '' then raise exception 'Please answer every required question.'; end if;
    if length(answer_value) > 4000 then raise exception 'An answer is too long.'; end if;
  end loop;
  if kind = 'consumer' and (p_answers ->> 'price') !~ '^[0-9]+([.][0-9]{1,2})?$' then
    raise exception 'Enter a valid price in rupees.';
  end if;

  perform pg_advisory_xact_lock(hashtext('dana-response-quota-lock'));

  if exists (select 1 from public.responses where respondent_id = p_respondent_id) then
    return jsonb_build_object('ok', true, 'duplicate', true);
  end if;
  select * into cfg from public.research_settings where id = true;
  select * into project_cfg from public.research_projects where id = cfg.active_project_id;
  select count(*) into response_count from public.responses
    where completed and project_id = cfg.active_project_id;
  if not cfg.is_open or response_count >= project_cfg.max_responses then
    raise exception 'Thank you! DANA''s initial research survey has reached its response limit.';
  end if;
  select count(*) into category_count from public.responses
    where completed and project_id = cfg.active_project_id and category = p_category;
  if category_count >= coalesce((project_cfg.category_quotas ->> p_category)::integer, 0) then
    raise exception 'This respondent category has reached its quota.';
  end if;
  if kind = 'consumer' and project_cfg.age_quota_enforced then
    select count(*) into age_count from public.responses
      where completed and project_id = cfg.active_project_id and age_group = p_age_group;
    if age_count >= case p_age_group when '18-25' then 8 when '26-35' then 8 when '36-45' then 7 else 7 end then
      raise exception 'This age group has reached its quota.';
    end if;
  end if;
  insert into public.responses (respondent_id, project_id, respondent_type, category, age_group, answers)
    values (p_respondent_id, cfg.active_project_id, kind, p_category, p_age_group, p_answers);
  return jsonb_build_object('ok', true, 'duplicate', false);
end;
$$;

create or replace function public.admin_update_settings(
  p_max_responses integer,
  p_is_open boolean,
  p_age_quota_enforced boolean,
  p_new_project boolean default false,
  p_project_name text default null
)
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  old_cfg public.research_settings%rowtype;
  old_project public.research_projects%rowtype;
  new_project_id uuid;
  new_project_name text;
begin
  if not public.is_research_admin() then raise exception 'Administrator access required.'; end if;
  if p_max_responses < 1 or p_max_responses > 10000 then raise exception 'The response limit must be between 1 and 10000.'; end if;
  if p_is_open is null or p_age_quota_enforced is null or p_new_project is null then
    raise exception 'All research settings are required.';
  end if;
  if length(coalesce(p_project_name, '')) > 100 then raise exception 'Project names are limited to 100 characters.'; end if;
  perform pg_advisory_xact_lock(hashtext('dana-response-quota-lock'));
  select * into old_cfg from public.research_settings where id = true for update;
  select * into old_project from public.research_projects where id = old_cfg.active_project_id for update;
  if p_new_project then
    new_project_name := nullif(btrim(coalesce(p_project_name, '')), '');
    if new_project_name is null then
      new_project_name := 'DANA Research — ' || to_char(now(), 'YYYY-MM-DD HH24:MI');
    end if;
    update public.research_projects set is_active = false
      where id = old_cfg.active_project_id;
    insert into public.research_projects
      (id, name, is_active, max_responses, age_quota_enforced, category_quotas, created_by)
      values (gen_random_uuid(), new_project_name, true, p_max_responses,
        p_age_quota_enforced, old_project.category_quotas, (select auth.uid()))
      returning id into new_project_id;
  else
    new_project_id := old_cfg.active_project_id;
    update public.research_projects set max_responses = p_max_responses,
      age_quota_enforced = p_age_quota_enforced
      where id = new_project_id;
  end if;
  update public.research_settings set max_responses = p_max_responses,
    active_project_id = new_project_id,
    is_open = p_is_open or p_new_project, age_quota_enforced = p_age_quota_enforced,
    updated_at = now(), updated_by = (select auth.uid()) where id = true;
  insert into public.settings_audit (changed_by, old_values, new_values)
  values ((select auth.uid()),
    jsonb_build_object('active_project_id', old_cfg.active_project_id,
      'max_responses', old_cfg.max_responses, 'is_open', old_cfg.is_open,
      'age_quota_enforced', old_cfg.age_quota_enforced),
    jsonb_build_object('active_project_id', new_project_id,
      'max_responses', p_max_responses, 'is_open', p_is_open or p_new_project,
      'age_quota_enforced', p_age_quota_enforced));
  return public.get_survey_status();
end;
$$;

create or replace function public.admin_correct_response(p_id uuid, p_answers jsonb)
returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  saved public.responses%rowtype;
  required_keys text[];
  answer_key text;
begin
  if not public.is_research_admin() then raise exception 'Administrator access required.'; end if;
  if jsonb_typeof(p_answers) <> 'object' then raise exception 'Answers must be a JSON object.'; end if;
  if octet_length(p_answers::text) > 30000 then raise exception 'Answers are too large.'; end if;
  select * into saved from public.responses where respondent_id = p_id for update;
  if not found then raise exception 'Response not found.'; end if;
  if saved.respondent_type = 'retailer' then
    required_keys := array['products','brands','complaints','terms','requirements'];
  else
    required_keys := array['products','sources','problems','frequency','pack_size','price','try_new','try_reason','repeat_buy','repeat_factors'];
  end if;
  foreach answer_key in array required_keys loop
    if jsonb_typeof(p_answers -> answer_key) is distinct from 'string' then
      raise exception 'Answers must be plain text.';
    end if;
    if btrim(coalesce(p_answers ->> answer_key, '')) = '' then
      raise exception 'Corrections must preserve every required answer.';
    end if;
    if length(p_answers ->> answer_key) > 4000 then raise exception 'An answer is too long.'; end if;
  end loop;
  if saved.respondent_type = 'consumer' and (p_answers ->> 'price') !~ '^[0-9]+([.][0-9]{1,2})?$' then
    raise exception 'Enter a valid price in rupees.';
  end if;
  update public.responses set answers = p_answers where respondent_id = p_id;
end;
$$;

revoke all on function public.get_survey_status(uuid) from public;
revoke all on function public.submit_research_response(uuid,text,text,jsonb) from public;
revoke all on function public.admin_update_settings(integer,boolean,boolean,boolean,text) from public;
revoke all on function public.admin_correct_response(uuid,jsonb) from public;
revoke all on function public.is_research_admin() from public;
grant execute on function public.get_survey_status(uuid) to anon, authenticated;
grant execute on function public.submit_research_response(uuid,text,text,jsonb) to anon;
grant execute on function public.admin_update_settings(integer,boolean,boolean,boolean,text) to authenticated;
grant execute on function public.admin_correct_response(uuid,jsonb) to authenticated;
grant execute on function public.is_research_admin() to authenticated;
