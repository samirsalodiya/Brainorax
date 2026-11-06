-- Keep the stored seat limit aligned with the demo's independently enforced
-- three-teacher and three-student invite limits for new registrations too.

create or replace function public.set_school_demo_seat_limit()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if new.demo_only then
    new.seat_limit := 3;
  end if;
  return new;
end;
$$;

drop trigger if exists set_school_demo_seat_limit on public.schools;
create trigger set_school_demo_seat_limit
before insert or update of demo_only on public.schools
for each row execute function public.set_school_demo_seat_limit();

update public.schools
set seat_limit = 3
where demo_only = true and seat_limit is distinct from 3;

notify pgrst, 'reload schema';
