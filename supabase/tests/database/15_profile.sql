-- My profile: a person can change their own details, and nobody else's.
begin;
select plan(9);

insert into auth.users (id) values ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002');
create function pg_temp.login(p_user text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_user, 'aal', 'aal1', 'role', 'authenticated')::text, true);
$$;
grant execute on function pg_temp.login(text) to authenticated;

select pg_temp.login('00000000-0000-0000-0000-000000000001');
set local role authenticated;
select lives_ok($$select public.update_my_profile('Sok Dara', 'male', date '1995-04-02', true, 'Sok Mean', 'Mother', '012 345 678', '', '', '')$$, 'a person can save their profile');
select is((select display_name from public.user_profiles), 'Sok Dara', 'the name is saved');
select is((select dob_visible from public.user_profiles), true, 'and so is the date of birth switch');
select throws_like($$select public.update_my_profile('', null, null, false, '', '', '', '', '', '')$$, '%Enter your name%', 'a name is required');
select throws_like($$select public.update_my_profile('Sok', null, date '2999-01-01', false, '', '', '', '', '', '')$$, '%real date of birth%', 'birth date can''t be in the future');
select throws_like($$select public.update_my_profile('Sok', null, null, false, 'Sok Mean', '', '', '', '', '')$$, '%name, relationship and phone%', 'a contact needs name, relationship and phone');
select throws_like($$select public.update_my_profile('Sok', null, null, false, 'Sok Mean', 'Mother', '', '', '', '')$$, '%name, relationship and phone%', 'a contact without a phone is refused');
select throws_like($$select public.update_my_profile('Sok', null, null, false, 'Sok Mean', 'Mother', 'abc', '', '', '')$$, '%real phone number%', 'a phone number must look like one');
reset role;

select pg_temp.login('00000000-0000-0000-0000-000000000002');
set local role authenticated;
select is((select display_name from public.user_profiles), null, 'someone else keeps their own profile untouched');
reset role;

select * from finish();
rollback;
