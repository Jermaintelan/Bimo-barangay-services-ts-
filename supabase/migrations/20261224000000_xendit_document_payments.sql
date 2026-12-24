alter table public.document_requests
  drop constraint document_requests_status_check;

alter table public.document_requests
  add constraint document_requests_status_check
  check (status in ('pending_payment', 'pending', 'processing', 'ready_for_pickup', 'picked_up', 'completed', 'rejected', 'cancelled'));

create table public.xendit_document_payments (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null unique references public.document_requests (id) on delete cascade,
  invoice_id text not null unique,
  payment_method text not null check (payment_method in ('GCASH', 'PAYMAYA')),
  amount numeric(10, 2) not null check (amount > 0),
  status text not null default 'pending' check (status in ('pending', 'paid', 'expired', 'failed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  paid_at timestamptz
);

alter table public.xendit_document_payments enable row level security;
revoke all on public.xendit_document_payments from anon, authenticated;
