-- Preserve the deployed plan-code rules while allowing the 48-hour demo. 
do $$
declare
  existing_expression text;
begin
  select pg_get_expr(conbin, conrelid)
    into existing_expression
    from pg_constraint
   where conrelid = 'public.schools'::regclass
     and conname = 'schools_plan_code_check'
     and contype = 'c';

  if existing_expression is not null and position('demo_2day' in existing_expression) = 0 then
    alter table public.schools drop constraint schools_plan_code_check;
    execute format(
      'alter table public.schools add constraint schools_plan_code_check check ((%s) or plan_code = %L)',
      existing_expression, 'demo_2day'
    );
  end if;
end $$;
