-- Track teacher-to-school offline remittances independently from student access payments.
-- Approving a student accrues one configured fee to the approving teacher.

insert into public.school_teacher_fee_entries(school_id, teacher_user_id, student_user_id, amount_paise, recorded_at)
select e.school_id, e.approved_by, e.student_user_id, b.student_fee_paise, coalesce(e.approved_at, e.updated_at, now())
from public.school_student_enrollments e
join public.users teacher on teacher.id = e.approved_by and teacher.school_id = e.school_id and teacher.role = 'teacher'
join public.school_billing_settings b on b.school_id = e.school_id and b.student_access_mode = 'paid' and b.student_fee_paise > 0
where e.status = 'approved'
  and not exists (
    select 1 from public.school_teacher_fee_entries fee
    where fee.school_id = e.school_id and fee.student_user_id = e.student_user_id
  )
on conflict (school_id, student_user_id) do nothing;

create or replace function public.approve_school_student(p_school_id text, p_student_user_id text, p_staff_id text)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_staff_role text;
  v_enrollment public.school_student_enrollments%rowtype;
  v_fee integer;
begin
  select role into v_staff_role
  from public.users
  where id = p_staff_id and school_id = p_school_id and role in ('school', 'teacher');
  if not found then raise exception using errcode = 'P0001', message = 'STAFF_MISMATCH'; end if;

  select * into v_enrollment
  from public.school_student_enrollments
  where school_id = p_school_id and student_user_id = p_student_user_id
  for update;
  if not found then raise exception using errcode = 'P0001', message = 'ENROLLMENT_NOT_FOUND'; end if;
  if v_staff_role = 'teacher' and v_enrollment.assigned_teacher_id is distinct from p_staff_id then
    raise exception using errcode = 'P0001', message = 'TEACHER_ASSIGNMENT_MISMATCH';
  end if;

  if v_enrollment.status <> 'approved' then
    update public.school_student_enrollments
    set status = 'approved', approved_by = p_staff_id, approved_at = now(), updated_at = now()
    where id = v_enrollment.id;
  end if;

  if v_staff_role = 'teacher' then
    select student_fee_paise into v_fee
    from public.school_billing_settings
    where school_id = p_school_id and student_access_mode = 'paid';

    if coalesce(v_fee, 0) > 0 then
      insert into public.school_teacher_fee_entries(school_id, teacher_user_id, student_user_id, amount_paise)
      values (p_school_id, p_staff_id, p_student_user_id, v_fee)
      on conflict (school_id, student_user_id) do nothing;
    end if;
  end if;

  return true;
end;
$$;

revoke all on function public.approve_school_student(text, text, text) from public, anon, authenticated;
grant execute on function public.approve_school_student(text, text, text) to service_role;

notify pgrst, 'reload schema';
