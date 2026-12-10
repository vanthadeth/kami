-- Departments and positions as a tree, chunk 1.
-- A position now belongs to one department and has a level: 6 CEO, 5 Top Management,
-- 4 Middle Management, 3 Supervisor, 2 Senior Officer, 1 Officer.
-- Position names stay unique across the business, because people keep their position as a name.

alter table public.business_positions
  add column department_id uuid references public.business_departments (id) on delete restrict,
  add column level smallint not null default 1 check (level between 1 and 6);
create index business_positions_department_idx on public.business_positions (department_id);

-- Existing positions go under the department most of their people are in (level 1).
-- A position nobody holds stays without a department until the owner places it.
update public.business_positions p
   set department_id = (
     select d.id
       from public.business_members m
       join public.business_departments d on d.business_id = m.business_id and lower(d.name) = lower(m.department)
      where m.business_id = p.business_id and lower(m."position") = lower(p.name)
      group by d.id order by count(*) desc, d.name limit 1);

drop function public.create_position(uuid, text);
drop function public.rename_position(uuid, uuid, text);

create function public.create_position(p_business_id uuid, p_name text, p_department_id uuid default null, p_level int default 1) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := btrim(coalesce(p_name, ''));
  v_id uuid;
begin
  perform private.require_owner(p_business_id);
  if v_name = '' then raise exception 'Enter a name' using errcode = 'check_violation'; end if;
  if length(v_name) > 80 then raise exception 'Enter a shorter name' using errcode = 'check_violation'; end if;
  if p_level is null or p_level not between 1 and 6 then raise exception 'Choose a level from L1 to L6' using errcode = 'check_violation'; end if;
  if p_department_id is not null and not exists (select 1 from public.business_departments where id = p_department_id and business_id = p_business_id) then
    raise exception 'That department does not exist' using errcode = 'no_data_found';
  end if;
  if exists (select 1 from public.business_positions where business_id = p_business_id and lower(name) = lower(v_name)) then
    raise exception 'A position with this name already exists' using errcode = 'unique_violation';
  end if;
  insert into public.business_positions (business_id, name, department_id, level)
  values (p_business_id, v_name, p_department_id, p_level) returning id into v_id;
  return v_id;
end $$;

-- Changes the name, department and level. A new name reaches everyone who has the position.
-- The department can't change while people or pending invitations still use the position.
create function public.update_position(p_business_id uuid, p_id uuid, p_name text, p_department_id uuid, p_level int) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := btrim(coalesce(p_name, ''));
  v_old public.business_positions;
begin
  perform private.require_owner(p_business_id);
  select * into v_old from public.business_positions where id = p_id and business_id = p_business_id;
  if v_old.id is null then raise exception 'That position does not exist' using errcode = 'no_data_found'; end if;
  if v_name = '' then raise exception 'Enter a name' using errcode = 'check_violation'; end if;
  if length(v_name) > 80 then raise exception 'Enter a shorter name' using errcode = 'check_violation'; end if;
  if p_level is null or p_level not between 1 and 6 then raise exception 'Choose a level from L1 to L6' using errcode = 'check_violation'; end if;
  if p_department_id is not null and not exists (select 1 from public.business_departments where id = p_department_id and business_id = p_business_id) then
    raise exception 'That department does not exist' using errcode = 'no_data_found';
  end if;
  if exists (select 1 from public.business_positions where business_id = p_business_id and lower(name) = lower(v_name) and id <> p_id) then
    raise exception 'A position with this name already exists' using errcode = 'unique_violation';
  end if;
  if p_department_id is distinct from v_old.department_id then
    if exists (select 1 from public.business_members where business_id = p_business_id and lower("position") = lower(v_old.name)) then
      raise exception 'Move the people with this position to another one first' using errcode = 'check_violation';
    end if;
    if exists (select 1 from public.business_invitations where business_id = p_business_id and state = 'pending' and lower("position") = lower(v_old.name)) then
      raise exception 'Cancel the pending invitations for this position first' using errcode = 'check_violation';
    end if;
  end if;
  update public.business_positions set name = v_name, department_id = p_department_id, level = p_level where id = p_id;
  if v_name <> v_old.name then
    update public.business_members set "position" = v_name where business_id = p_business_id and lower("position") = lower(v_old.name);
    update public.business_invitations set "position" = v_name where business_id = p_business_id and lower("position") = lower(v_old.name);
  end if;
end $$;

-- A department that still has positions can't be deleted.
create or replace function public.delete_department(p_business_id uuid, p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_old text;
begin
  perform private.require_owner(p_business_id);
  select name into v_old from public.business_departments where id = p_id and business_id = p_business_id;
  if v_old is null then raise exception 'That department does not exist' using errcode = 'no_data_found'; end if;
  if exists (select 1 from public.business_members where business_id = p_business_id and lower(department) = lower(v_old)) then
    raise exception 'Move the people in this department to another one first' using errcode = 'check_violation';
  end if;
  if exists (select 1 from public.business_invitations where business_id = p_business_id and state = 'pending' and lower(department) = lower(v_old)) then
    raise exception 'Cancel the pending invitations for this department first' using errcode = 'check_violation';
  end if;
  if exists (select 1 from public.business_positions where department_id = p_id) then
    raise exception 'Move or delete the positions in this department first' using errcode = 'check_violation';
  end if;
  delete from public.business_departments where id = p_id;
end $$;

revoke all on function public.create_position(uuid, text, uuid, int), public.update_position(uuid, uuid, text, uuid, int) from public, anon;
grant execute on function public.create_position(uuid, text, uuid, int), public.update_position(uuid, uuid, text, uuid, int) to authenticated;
