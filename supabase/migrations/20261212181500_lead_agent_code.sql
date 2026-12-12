-- NOT APPLIED. Waiting for Kienan's approval. Do not run this on production Supabase.
-- The app already stores the agent code inside Leads.journey as agent_code, next to partner_code.
-- After this statement is applied, set LEADS_AGENT_CODE_COLUMN=1 so new leads also copy it to this column.

alter table public."Leads" add column if not exists agent_code text;

comment on column public."Leads".agent_code is
  'HomeFront team agent code (HF-KIENAN, HF-LEO, HF-LEVI, HF-MICHAEL) captured with a lead. Attribution only. Partner code stays in partner_code.';
