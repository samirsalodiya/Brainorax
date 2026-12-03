-- Add Institute as a first-class institution type. Its plan prices follow the
-- existing college/university higher-education pricing.
alter table public.schools
  drop constraint if exists schools_institution_type_check;
alter table public.schools
  add constraint schools_institution_type_check
  check (institution_type in ('school', 'college', 'university', 'institute'));

alter table public.school_partner_requests
  drop constraint if exists school_partner_requests_institution_type_check;
alter table public.school_partner_requests
  add constraint school_partner_requests_institution_type_check
  check (institution_type in ('school', 'college', 'university', 'institute'));

-- The security-definer registration RPCs validate the type themselves as well
-- as relying on the table constraint. Extend their existing allow-list while
-- preserving the deployed function bodies and permissions.
do $migration$
declare
  v_function regprocedure;
  v_definition text;
  v_updated text;
  v_functions regprocedure[] := array[
    'public.create_school_self_serve_demo(jsonb,jsonb,text[],text)'::regprocedure,
    'public.redeem_school_plan_comp_pass(text,jsonb,jsonb,text[],text,text,integer,integer)'::regprocedure,
    'public.redeem_school_demo_pass(text,jsonb,jsonb,text[],text)'::regprocedure
  ];
begin
  foreach v_function in array v_functions loop
    select pg_get_functiondef(v_function) into v_definition;
    v_updated := regexp_replace(
      v_definition,
      'array\[\s*''school''\s*,\s*''college''\s*,\s*''university''\s*\]',
      'array[''school'',''college'',''university'',''institute'']',
      'gi'
    );
    if v_updated = v_definition then
      raise exception 'Could not extend institution type validation in %', v_function;
    end if;
    execute v_updated;
  end loop;
end;
$migration$;

notify pgrst, 'reload schema';
