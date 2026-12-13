import { agentByCode } from "../people/team";
import { generatePartnerCode, normalizePartnerRole, normalizeRefCode, type PartnerRole } from "./model";

export type DemoLeadStatus = "signed_up" | "in_progress" | "qualified" | "closed" | "lost";

export type DemoPartner = {
  id: string;
  displayName: string;
  businessName: string | null;
  role: PartnerRole;
  email: string;
  phone: string;
  refCode: string;
  referredBy: string | null;
  photoDataUrl: string | null;
};

export type DemoLead = {
  id: string;
  partnerCode: string;
  displayName: string;
  status: DemoLeadStatus;
  productType: "real_estate";
  createdAt: string;
};

export type DemoEvent = {
  refCode: string;
  type: "click" | "install" | "signup";
  createdAt: string;
};

export type ConsumerRequestKind =
  | "home_value"
  | "market_analysis"
  | "homes_for_sale"
  | "question"
  | "programs"
  | "buy_readiness"
  | "market_alert"
  | "eligibility"
  | "incentives"
  | "hero_savings"
  | "financing";

export const CONSUMER_SELF_ID = "consumer-self";

export type ConsumerRequest = {
  id: string;
  kind: ConsumerRequestKind;
  name: string;
  phone: string;
  partnerCode: string | null;
  agentCode?: string | null;
  note: string | null;
  email: string | null;
  createdAt: string;
};

export type DemoDb = {
  partners: DemoPartner[];
  leads: DemoLead[];
  events: DemoEvent[];
  requests?: ConsumerRequest[];
};

export const DEMO_SEED_CODE = "HF-DEMO42";

export function createSeedDemo(): DemoDb {
  const clicks = Array.from({ length: 8 }, (_, index) => ({
    refCode: DEMO_SEED_CODE,
    type: "click" as const,
    createdAt: new Date(Date.UTC(2026, 10, index + 1, 16, 0, 0)).toISOString(),
  }));
  const installs = Array.from({ length: 3 }, (_, index) => ({
    refCode: DEMO_SEED_CODE,
    type: "install" as const,
    createdAt: new Date(Date.UTC(2026, 10, 10 + index, 16, 0, 0)).toISOString(),
  }));
  return {
    partners: [
      {
        id: "partner-alex",
        displayName: "Alex Rivera",
        businessName: null,
        role: "agent",
        email: "alex.rivera@example.com",
        phone: "4425550142",
        refCode: DEMO_SEED_CODE,
        referredBy: null,
        photoDataUrl: null,
      },
    ],
    leads: [
      {
        id: "lead-jordan",
        partnerCode: DEMO_SEED_CODE,
        displayName: "Jordan Hale",
        status: "signed_up",
        productType: "real_estate",
        createdAt: "2026-11-02T16:00:00.000Z",
      },
      {
        id: "lead-priya",
        partnerCode: DEMO_SEED_CODE,
        displayName: "Priya Nunez",
        status: "in_progress",
        productType: "real_estate",
        createdAt: "2026-11-18T16:00:00.000Z",
      },
      {
        id: "lead-chris",
        partnerCode: DEMO_SEED_CODE,
        displayName: "Chris Dalton",
        status: "qualified",
        productType: "real_estate",
        createdAt: "2026-12-01T16:00:00.000Z",
      },
    ],
    events: [...clicks, ...installs],
  };
}

export function findDemoPartner(db: DemoDb, rawCode: string | null | undefined): DemoPartner | null {
  const code = normalizeRefCode(rawCode);
  if (!code) return null;
  return db.partners.find((partner) => partner.refCode === code) || null;
}

export function recordDemoClick(db: DemoDb, rawCode: string, now = new Date()): DemoDb | null {
  const partner = findDemoPartner(db, rawCode);
  if (!partner) return null;
  return {
    ...db,
    events: [...db.events, { refCode: partner.refCode, type: "click", createdAt: now.toISOString() }],
  };
}

export type DemoRegisterInput = {
  displayName: string;
  businessName?: string | null;
  role: string;
  email: string;
  phone: string;
  password: string;
  referredByCode?: string | null;
  photoDataUrl?: string | null;
  tcpaAccepted?: boolean;
};

export function registerDemoPartner(
  db: DemoDb,
  input: DemoRegisterInput,
  now = new Date(),
  nextCode = generatePartnerCode()
): { ok: true; db: DemoDb; partner: DemoPartner } | { ok: false; error: string } {
  const displayName = input.displayName.trim().replace(/\s+/g, " ");
  const email = input.email.trim().toLowerCase();
  const phone = input.phone.replace(/\D+/g, "");
  const role = normalizePartnerRole(input.role);
  if (displayName.length < 2) return { ok: false, error: "Enter your name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "Enter a valid email." };
  if (phone.length < 10) return { ok: false, error: "Enter a phone number." };
  if (!role) return { ok: false, error: "Choose a role." };
  if (input.password.length < 8) return { ok: false, error: "Use at least 8 characters for your password." };
  if (input.tcpaAccepted !== true) return { ok: false, error: "Consent is required." };
  if (db.partners.some((partner) => partner.email === email)) {
    return { ok: false, error: "An account with this email already exists." };
  }

  const referredBy = findDemoPartner(db, input.referredByCode);
  const partner: DemoPartner = {
    id: `partner-${now.getTime()}`,
    displayName,
    businessName: input.businessName?.trim() || null,
    role,
    email,
    phone,
    refCode: nextCode,
    referredBy: referredBy?.refCode || null,
    photoDataUrl: input.photoDataUrl || null,
  };

  let leads = db.leads;
  let events = db.events;
  if (referredBy) {
    leads = [
      ...leads,
      {
        id: `lead-${now.getTime()}`,
        partnerCode: referredBy.refCode,
        displayName,
        status: "signed_up",
        productType: "real_estate",
        createdAt: now.toISOString(),
      },
    ];
    events = [...events, { refCode: referredBy.refCode, type: "signup", createdAt: now.toISOString() }];
  }

  return { ok: true, partner, db: { ...db, partners: [...db.partners, partner], leads, events } };
}

export function submitConsumerRequest(
  db: DemoDb,
  input: {
    kind: ConsumerRequestKind;
    name: string;
    phone: string;
    partnerCode?: string | null;
    agentCode?: string | null;
    note?: string | null;
    email?: string | null;
    tcpaAccepted?: boolean;
  },
  now = new Date()
): { ok: true; db: DemoDb; partnerCode: string | null } | { ok: false; error: string } {
  const name = input.name.trim().replace(/\s+/g, " ");
  const phone = input.phone.replace(/\D+/g, "");
  if (name.length < 2) return { ok: false, error: "Enter your name." };
  if (phone.length < 10) return { ok: false, error: "Enter a phone number." };
  if (input.tcpaAccepted !== true) return { ok: false, error: "Consent is required." };
  let email: string | null = null;
  if (input.email?.trim()) {
    email = input.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "Enter a valid email." };
  }
  const partner = findDemoPartner(db, input.partnerCode);
  const agent = agentByCode(input.agentCode);
  const createdAt = now.toISOString();
  const request: ConsumerRequest = {
    id: `request-${now.getTime()}`,
    kind: input.kind,
    name,
    phone,
    partnerCode: partner ? partner.refCode : null,
    agentCode: agent ? agent.code : null,
    note: input.note?.trim() || null,
    email,
    createdAt,
  };
  const requests = [...(db.requests || []), request];
  if (!partner) return { ok: true, partnerCode: null, db: { ...db, requests } };
  return {
    ok: true,
    partnerCode: partner.refCode,
    db: {
      ...db,
      requests,
      leads: [
        ...db.leads,
        {
          id: `lead-${request.id}`,
          partnerCode: partner.refCode,
          displayName: name,
          status: "signed_up",
          productType: "real_estate",
          createdAt,
        },
      ],
      events: [...db.events, { refCode: partner.refCode, type: "signup", createdAt }],
    },
  };
}

export function ensureConsumerShareCode(
  db: DemoDb,
  _now = new Date(),
  nextCode = generatePartnerCode()
): { db: DemoDb; code: string } {
  const existing = db.partners.find((partner) => partner.id === CONSUMER_SELF_ID);
  if (existing) return { db, code: existing.refCode };
  const partner: DemoPartner = {
    id: CONSUMER_SELF_ID,
    displayName: "You",
    businessName: null,
    role: "other",
    email: "self@device.local",
    phone: "4420000000",
    refCode: nextCode,
    referredBy: null,
    photoDataUrl: null,
  };
  return { db: { ...db, partners: [...db.partners, partner] }, code: partner.refCode };
}

export function demoDashboard(db: DemoDb, partnerId: string) {
  const partner = db.partners.find((item) => item.id === partnerId) || null;
  if (!partner) return null;
  const leads = db.leads
    .filter((lead) => lead.partnerCode === partner.refCode)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const events = db.events.filter((event) => event.refCode === partner.refCode);
  const referrer = partner.referredBy ? findDemoPartner(db, partner.referredBy) : null;
  return {
    partner,
    referrer,
    stats: {
      clicks: events.filter((event) => event.type === "click").length,
      installs: events.filter((event) => event.type === "install").length,
      signups: leads.length,
    },
    leads,
  };
}
