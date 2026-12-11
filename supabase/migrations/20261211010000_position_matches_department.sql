-- A position belongs to one department, so a person (or invitation) can't pair a position with a different department.
-- Checked when an invitation is created and when a member's position or department changes.
-- Positions with no department yet are left alone, and old rows that don't change are not re-checked.

create function private.check_position_department() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_dept_id uuid;
  v_dept_name text;
begin
  if coalesce(btrim(new."position"), '') = '' or coalesce(btrim(new.department), '') = '' then return new; end if;
  if tg_op = 'UPDATE' and new."position" is not distinct from old."position" and new.department is not distinct from old.department then return new; end if;
  select department_id into v_dept_id from public.business_positions
   where business_id = new.business_id and lower(name) = lower(btrim(new."position"));
  if v_dept_id is null then return new; end if;
  select name into v_dept_name from public.business_departments where id = v_dept_id;
  if lower(v_dept_name) <> lower(btrim(new.department)) then
    raise exception 'This position belongs to the % department', v_dept_name using errcode = 'check_violation';
  end if;
  return new;
end $$;
revoke all on function private.check_position_department() from public, anon, authenticated;

create trigger members_position_department before update on public.business_members
  for each row execute function private.check_position_department();
create trigger invitations_position_department before insert on public.business_invitations
  for each row execute function private.check_position_department();
