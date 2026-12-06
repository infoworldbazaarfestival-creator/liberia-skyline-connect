CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id text NOT NULL,
  plan_name text NOT NULL,
  amount integer NOT NULL,
  currency text NOT NULL,
  phone text NOT NULL,
  status text NOT NULL DEFAULT 'INITIATED',
  pay_token text,
  notif_token text,
  txn_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.payments TO service_role;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;