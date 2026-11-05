-- Idempotency/audit log for institution Razorpay webhook delivery.
-- The endpoint verifies the Razorpay signature and fetches the provider order
-- and payment before it changes a school workspace.

create table if not exists public.school_payment_webhook_events (
  event_id text primary key,
  event_type text not null,
  order_id text,
  payment_id text,
  processing_status text not null default 'processing'
    check (processing_status in ('processing', 'processed', 'ignored', 'failed')),
  error_message text,
  received_at timestamptz not null default now(),
  processed_at timestamptz
);

create index if not exists school_payment_webhook_events_order_received_idx
  on public.school_payment_webhook_events (order_id, received_at desc);

create index if not exists school_payment_webhook_events_failed_received_idx
  on public.school_payment_webhook_events (received_at desc)
  where processing_status = 'failed';

alter table public.school_payment_webhook_events enable row level security;
revoke all on public.school_payment_webhook_events from public, anon, authenticated;
grant select, insert, update on public.school_payment_webhook_events to service_role;

notify pgrst, 'reload schema';
