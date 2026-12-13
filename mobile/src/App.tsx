import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import {
  LEAD_STATUS_LABELS,
  ROLE_LABELS,
  buildHomePlanUrl,
  buildPartnerShareUrl,
  generatePartnerCode,
  type PartnerRole,
} from "../../lib/referrals/model";
import {
  createSeedDemo,
  demoDashboard,
  findDemoPartner,
  recordDemoClick,
  registerDemoPartner,
  type DemoDb,
  type DemoPartner,
} from "../../lib/referrals/demoStore";
import { BROKER_DISCLOSURE, CALIFORNIA_LINE, CONNECT_LINE, TCPA_DISCLOSURE } from "@/lib/compliance";
import { LEADER_MORTGAGE_LINE, NATIONWIDE_EDUCATION_LINE } from "@/lib/people/leader";
import { HOUSING_TOPICS } from "@/lib/education/housingTopics";
import { trackContactAction } from "@/lib/contactTracking";
import { SMS_DRAFTS, smsHref } from "@/lib/smsLink";
import { AGENT_SHARE_MESSAGE, AGENT_STORAGE_KEY, TEAM_SELF_KEY, agentByCode, agentById, agentShareUrl } from "@/lib/people/team";
import { refCodeFromUrl } from "../../lib/referrals/model";
import { copyText, openHomePlan, pickPhoto, shareNative, watchPartnerLinks } from "./native";
import { clearAccessToken, deleteLiveAccount, loadLiveAccount, lookupLiveCode, registerLivePartner, storedAccessToken, submitLiveLead, type LiveView } from "./live";
import { ConsumerScreens, MAIN_TABS, TabBar, type ConsumerRoute } from "./consumer";
import { applyConcept, readConcept } from "./theme";
import { publicAsset } from "./publicAsset";
import { ensureConsumerShareCode, submitConsumerRequest, type ConsumerRequestKind } from "../../lib/referrals/demoStore";

const DB_KEY = "hf_demo_db_v1";
const SESSION_KEY = "hf_demo_session_v1";
const SHARE_KEY = "hf_share_code";
const DEMO = import.meta.env.VITE_DEMO !== "false";

function readStoredAgent(): string | null {
  try {
    const fromUrl = agentByCode(refCodeFromUrl(window.location.href).refCode);
    const stored = agentByCode(localStorage.getItem(AGENT_STORAGE_KEY));
    const agent = fromUrl || stored;
    if (agent) localStorage.setItem(AGENT_STORAGE_KEY, agent.code);
    return agent?.code ?? null;
  } catch {
    return null;
  }
}

function readStoredTeamSelf(): string | null {
  try {
    return agentById(localStorage.getItem(TEAM_SELF_KEY))?.id ?? null;
  } catch {
    return null;
  }
}

function hideDemoChrome(): boolean {
  if (!DEMO) return false;
  try {
    return new URLSearchParams(window.location.search).get("capture") === "1";
  } catch {
    return false;
  }
}

type Route = "home" | ConsumerRoute | "welcome" | "code" | "onboarding" | "about" | "shell";
type Tab = "home" | "referrals" | "profile";

function loadDb(): DemoDb {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) return createSeedDemo();
    const parsed = JSON.parse(raw) as DemoDb;
    if (!parsed.partners?.length) return createSeedDemo();
    return parsed;
  } catch {
    return createSeedDemo();
  }
}

function saveDb(db: DemoDb) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

const ROLES: PartnerRole[] = ["agent", "referral_partner", "veteran", "military_spouse", "other"];

export default function App() {
  const [booting, setBooting] = useState(true);
  const [db, setDb] = useState<DemoDb>(() => createSeedDemo());
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [route, setRoute] = useState<Route>(() => {
    try {
      const view = new URLSearchParams(window.location.search).get("view");
      if (view === "about") return "about";
    } catch {
      // Keep the normal home start.
    }
    return "home";
  });
  const [codeReturn, setCodeReturn] = useState<Route>("home");
  const [tab, setTab] = useState<Tab>("home");
  const [pendingCode, setPendingCode] = useState<string | null>(null);
  const [inviteLabel, setInviteLabel] = useState<string | null>(null);
  const [live, setLive] = useState<LiveView | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareCode, setShareCode] = useState<string | null>(null);
  const [agentCode, setAgentCode] = useState<string | null>(() => readStoredAgent());
  const [teamSelfId, setTeamSelfId] = useState<string | null>(() => readStoredTeamSelf());
  useEffect(() => {
    applyConcept(readConcept(), false);
  }, []);

  useEffect(() => {
    const node = document.querySelector(".screen");
    if (node instanceof HTMLElement) node.scrollTop = 0;
  }, [route]);

  useEffect(() => {
    void watchPartnerLinks((code) => {
      const agent = agentByCode(code);
      if (agent) {
        setAgentCode(agent.code);
        try {
          localStorage.setItem(AGENT_STORAGE_KEY, agent.code);
        } catch {
          // The session still keeps the agent for this visit.
        }
        return;
      }
      setPendingCode(code);
      setRoute("code");
    });
  }, []);

  useEffect(() => {
    if (DEMO) {
      const stored = loadDb();
      const hadShare = stored.partners.some((partner) => partner.id === "consumer-self");
      const shared = ensureConsumerShareCode(stored);
      if (!hadShare) saveDb(shared.db);
      setDb(shared.db);
      setShareCode(shared.code);
      const session = localStorage.getItem(SESSION_KEY);
      if (session && stored.partners.some((partner) => partner.id === session)) {
        setSessionId(session);
      }
      try {
        sessionStorage.setItem("hf_test", "1");
      } catch {
        // Sample taps stay marked as tests when storage is available.
      }
      const timer = window.setTimeout(() => setBooting(false), 700);
      return () => window.clearTimeout(timer);
    }
    const existingShare = localStorage.getItem(SHARE_KEY);
    const nextShare = existingShare || generatePartnerCode();
    if (!existingShare) localStorage.setItem(SHARE_KEY, nextShare);
    setShareCode(nextShare);
    const token = storedAccessToken();
    if (!token) {
      setBooting(false);
      return;
    }
    let cancel = false;
    void loadLiveAccount(token).then((result) => {
      if (cancel) return;
      if (result.ok) {
        setLive(result.view);
      } else {
        clearAccessToken();
      }
      setBooting(false);
    });
    return () => {
      cancel = true;
    };
  }, []);

  function persist(next: DemoDb, nextSession: string | null = sessionId) {
    setDb(next);
    saveDb(next);
    setSessionId(nextSession);
    if (nextSession) localStorage.setItem(SESSION_KEY, nextSession);
    else localStorage.removeItem(SESSION_KEY);
  }

  const dashboard = DEMO ? (sessionId ? demoDashboard(db, sessionId) : null) : live;

  if (booting) {
    return (
      <div className="app">
        <div className="phone boot">
          <img src={publicAsset("/badge.png")} alt="HomeFront" />
          <p>HomeFront</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="phone">
        <div className="screen">
        {DEMO && !hideDemoChrome() ? (
          <div className="banner" data-testid="sample-banner">
            Sample data on this phone. Nothing is sent to HomeFront servers until the site update is live.
          </div>
        ) : null}
        {route === "home" || route === "explore" || route === "tools" || route === "share" || route === "who" || route === "me" || route === "worth" || route === "analysis" || route === "programs" || route === "homes" || route === "question" || route === "team" || route === "ready" || route === "updates" || route === "qualify" || route === "incentives" || route === "hero_savings" || route === "financing" ? (
          <ConsumerScreens
            concept={readConcept()}
            screen={route}
            partnerCode={pendingCode}
            shareCode={shareCode}
            featuredAgentId={agentByCode(agentCode)?.id ?? null}
            teamSelfId={teamSelfId}
            onTeamUnlock={(id) => {
              setTeamSelfId(id);
              try {
                localStorage.setItem(TEAM_SELF_KEY, id);
              } catch {
                // Team mode still lasts for this visit.
              }
            }}
            onTeamLeave={() => {
              setTeamSelfId(null);
              try {
                localStorage.removeItem(TEAM_SELF_KEY);
              } catch {
                // Ignore a blocked store.
              }
            }}
            onShareAgent={(agent) => {
              const url = agentShareUrl(agent);
              void shareNative(url, AGENT_SHARE_MESSAGE).then(async (result) => {
                if (result === "unavailable") await copyText(url);
              });
            }}
            onNavigate={(next) => setRoute(next)}
            onPartnerCode={() => {
              setCodeReturn(route);
              setRoute("code");
            }}
            onBecomePartner={() => {
              setPendingCode(null);
              setRoute("onboarding");
            }}
            onPartnerHome={sessionId || live ? () => setRoute("shell") : null}
            onSubmit={async (kind: ConsumerRequestKind, name: string, phone: string, note?: string, email?: string) => {
              if (!DEMO) {
                const result = await submitLiveLead({ name, phone, partnerCode: pendingCode, kind, note, email, shareCode, agentCode });
                return result.ok ? null : result.error;
              }
              const result = submitConsumerRequest(db, {
                kind,
                name,
                phone,
                note,
                email,
                partnerCode: pendingCode,
                agentCode,
                tcpaAccepted: true,
              });
              if (!result.ok) return result.error;
              persist(result.db, sessionId);
              return null;
            }}
          />
        ) : null}
        {route === "welcome" ? (
          <Welcome
            onCode={() => {
              setCodeReturn("welcome");
              setRoute("code");
            }}
            onJoin={() => {
              setPendingCode(null);
              setRoute("onboarding");
            }}
            showSample={DEMO}
            onSample={() => {
              persist(db, "partner-alex");
              setTab("home");
              setRoute("shell");
            }}
            onAbout={() => setRoute("about")}
          />
        ) : null}
        {route === "about" ? <About onBack={() => setRoute("welcome")} /> : null}
        {route === "code" ? (
          <CodeEntry
            db={db}
            onBack={() => setRoute(codeReturn)}
            initialCode={pendingCode}
            lookup={DEMO ? undefined : lookupLiveCode}
            onAgent={(code) => {
              setAgentCode(code);
              try {
                localStorage.setItem(AGENT_STORAGE_KEY, code);
              } catch {
                // The session still keeps the agent for this visit.
              }
              setRoute("who");
            }}
            onLinked={(code, name) => {
              if (DEMO) {
                const next = recordDemoClick(db, code) || db;
                persist(next);
              }
              setPendingCode(code);
              setInviteLabel(name);
            }}
            onJoin={(code) => {
              setPendingCode(code);
              setRoute("onboarding");
            }}
          />
        ) : null}
        {route === "onboarding" ? (
          <Onboarding
            inviteName={inviteLabel}
            onBack={() => setRoute(pendingCode ? "code" : "welcome")}
            onCreate={async (input) => {
              if (!DEMO) {
                const result = await registerLivePartner({ ...input, referredByCode: pendingCode });
                if (!result.ok) return result.error;
                setLive(result.view);
                setTab("home");
                setRoute("shell");
                return null;
              }
              const result = registerDemoPartner(db, { ...input, referredByCode: pendingCode });
              if (!result.ok) return result.error;
              persist(result.db, result.partner.id);
              setTab("home");
              setRoute("shell");
              return null;
            }}
          />
        ) : null}
        {route === "shell" && dashboard ? (
          <Shell
            tab={tab}
            setTab={setTab}
            partner={dashboard.partner}
            stats={dashboard.stats}
            leads={dashboard.leads}
            referrerName={dashboard.referrer?.displayName || null}
            onShare={() => setShareOpen(true)}
            onOpenReferrer={() => {
              if (!DEMO || !sessionId) return;
              const current = demoDashboard(db, sessionId);
              if (!current?.referrer) return;
              persist(db, current.referrer.id);
              setTab("referrals");
            }}
            onSignOut={() => {
              if (!DEMO) {
                clearAccessToken();
                setLive(null);
              } else {
                persist(db, null);
              }
              setRoute("welcome");
            }}
            onReset={() => {
              const fresh = createSeedDemo();
              persist(fresh, null);
              setRoute("welcome");
            }}
            onDelete={() => {
              if (!DEMO) {
                const token = storedAccessToken();
                if (!token) return;
                void deleteLiveAccount(token).then((result) => {
                  if (!result.ok) return;
                  setLive(null);
                  setRoute("welcome");
                });
                return;
              }
              const next: DemoDb = {
                ...db,
                partners: db.partners.filter((partner) => partner.id !== dashboard.partner.id),
              };
              persist(next.partners.length ? next : createSeedDemo(), null);
              setRoute("welcome");
            }}
            onPhoto={async () => {
              const photo = await pickPhoto();
              if (!photo) return;
              const next: DemoDb = {
                ...db,
                partners: db.partners.map((partner) =>
                  partner.id === dashboard.partner.id ? { ...partner, photoDataUrl: photo } : partner
                ),
              };
              persist(next);
            }}
          />
        ) : null}
        </div>
        {(MAIN_TABS as readonly string[]).includes(route) ? (
          <TabBar route={route as ConsumerRoute} onNavigate={(next) => setRoute(next)} />
        ) : null}
      </div>
      {shareOpen && dashboard ? (
        <ShareSheet partner={dashboard.partner} onClose={() => setShareOpen(false)} />
      ) : null}
    </div>
  );
}

function ContactActions() {
  return (
    <div className="stack">
      <a className="btn" href={smsHref(SMS_DRAFTS.general)} onClick={() => trackContactAction("sms")}>
        Text 442-436-8161
      </a>
      <a className="btn secondary" href="tel:+14424368161" onClick={() => trackContactAction("call")}>
        Call 442-436-8161
      </a>
    </div>
  );
}

function Welcome({
  onCode,
  onJoin,
  onSample,
  onAbout,
  showSample,
}: {
  onCode: () => void;
  onJoin: () => void;
  onSample: () => void;
  onAbout: () => void;
  showSample: boolean;
}) {
  return (
    <div>
      <img src={publicAsset("/badge.png")} alt="HomeFront" style={{ width: 210, display: "block", margin: "8px auto 18px" }} />
      <p className="kicker">Veteran-led real estate</p>
      <h1>Partners who send people home.</h1>
      <p className="lede">
        Service members and veterans start a home plan. Partners get a code, a link, and a private list of people they've invited. {CONNECT_LINE}
      </p>
      <div className="stack">
        <button className="btn" data-testid="have-code" onClick={onCode}>
          I have a partner code
        </button>
        <button className="btn secondary" data-testid="become-partner" onClick={onJoin}>
          Set up my partner profile
        </button>
        {showSample ? (
          <button className="btn secondary" data-testid="sample-partner" onClick={onSample}>
            Open Alex Rivera&apos;s sample network
          </button>
        ) : null}
        <button className="btn secondary" type="button" onClick={onAbout}>
          About
        </button>
        <ContactActions />
        <p className="lede" style={{ margin: 0 }}>{BROKER_DISCLOSURE}</p>
      </div>
    </div>
  );
}

function About({ onBack }: { onBack: () => void }) {
  return (
    <div>
      <button className="btn secondary" type="button" onClick={onBack}>Back</button>
      <p className="kicker" style={{ marginTop: 18 }}>About</p>
      <h2>HomeFront</h2>
      <p className="lede" data-testid="nationwide-line">{NATIONWIDE_EDUCATION_LINE}</p>
      <p className="lede">{CALIFORNIA_LINE}</p>
      <div className="stack">
        {HOUSING_TOPICS.filter((topic) => topic.id !== "california" && topic.id !== "later").map((topic) => (
          <div className="card" key={topic.id}>
            <strong>{topic.title}</strong>
            <p className="lede" style={{ margin: "6px 0 0" }}>{topic.body}</p>
          </div>
        ))}
      </div>
      <p className="lede" data-testid="about-mortgage">{LEADER_MORTGAGE_LINE}</p>
      <ContactActions />
      <p className="lede">{BROKER_DISCLOSURE}</p>
    </div>
  );
}

function CodeEntry({
  db,
  initialCode,
  lookup,
  onBack,
  onLinked,
  onJoin,
  onAgent,
}: {
  db: DemoDb;
  initialCode: string | null;
  lookup?: (code: string) => Promise<{ displayName: string; businessName: string | null; refCode: string } | null>;
  onBack: () => void;
  onLinked: (code: string, name: string) => void;
  onJoin: (code: string) => void;
  onAgent: (code: string) => void;
}) {
  const [value, setValue] = useState(initialCode || "");
  const [linked, setLinked] = useState<DemoPartner | null>(null);
  const [error, setError] = useState("");

  return (
    <div>
      <button className="btn secondary" onClick={onBack} type="button">
        Back
      </button>
      <p className="kicker" style={{ marginTop: 18 }}>
        Partner code
      </p>
      <h2>Who sent you?</h2>
      <p className="lede">Enter the code a partner gave you. Sample code: HF-DEMO42.</p>
      <div className="stack">
        <input
          className="code-input"
          data-testid="code-input"
          value={value}
          autoCapitalize="characters"
          onChange={(event) => setValue(event.target.value.toUpperCase())}
          placeholder="HF-DEMO42"
        />
        {error ? <p className="error">{error}</p> : null}
        <button
          className="btn"
          data-testid="code-continue"
          type="button"
          onClick={() => {
            void (async () => {
              const teamAgent = agentByCode(value);
              if (teamAgent) {
                setError("");
                onAgent(teamAgent.code);
                return;
              }
              if (lookup) {
                const found = await lookup(value);
                if (!found) {
                  setLinked(null);
                  setError("That partner code was not found.");
                  return;
                }
                setError("");
                setLinked({
                  id: found.refCode,
                  displayName: found.displayName,
                  businessName: found.businessName,
                  role: "other",
                  email: "",
                  phone: "",
                  refCode: found.refCode,
                  referredBy: null,
                  photoDataUrl: null,
                });
                onLinked(found.refCode, found.displayName);
                return;
              }
              const partner = findDemoPartner(db, value);
              if (!partner) {
                setLinked(null);
                setError("That partner code is not in the sample list.");
                return;
              }
              setError("");
              setLinked(partner);
              onLinked(partner.refCode, partner.displayName);
            })();
          }}
        >
          Continue
        </button>
      </div>
      {linked ? (
        <div className="card" style={{ marginTop: 16 }} data-testid="code-linked">
          <p className="kicker">Linked</p>
          <h2 style={{ fontSize: 24 }}>{linked.displayName}</h2>
          <p className="lede">{linked.businessName || "HomeFront partner"}</p>
          <div className="stack">
            <button
              className="btn secondary"
              type="button"
              data-testid="start-plan"
              onClick={() => void openHomePlan(buildHomePlanUrl(linked.refCode))}
            >
              Start my home plan
            </button>
            <button className="btn" type="button" data-testid="join-from-code" onClick={() => onJoin(linked.refCode)}>
              Create my partner profile
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Onboarding({
  inviteName,
  onBack,
  onCreate,
}: {
  inviteName: string | null;
  onBack: () => void;
  onCreate: (input: {
    displayName: string;
    businessName: string;
    role: PartnerRole;
    email: string;
    phone: string;
    password: string;
    photoDataUrl: string | null;
    tcpaAccepted: boolean;
  }) => Promise<string | null>;
}) {
  const [step, setStep] = useState(0);
  const [displayName, setDisplayName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [role, setRole] = useState<PartnerRole>("agent");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [tcpa, setTcpa] = useState(false);
  const [error, setError] = useState("");

  async function next() {
    if (step === 0 && displayName.trim().length < 2) {
      setError("Enter your name.");
      return;
    }
    if (step === 2) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError("Enter a valid email.");
        return;
      }
      if (phone.replace(/\D+/g, "").length < 10) {
        setError("Enter a phone number.");
        return;
      }
      if (password.length < 8) {
        setError("Use at least 8 characters.");
        return;
      }
    }
    setError("");
    if (step < 3) {
      setStep(step + 1);
      return;
    }
    if (!tcpa) {
      setError("Consent is required.");
      return;
    }
    const failure = await onCreate({ displayName, businessName, role, email, phone, password, photoDataUrl: photo, tcpaAccepted: true });
    if (failure) setError(failure);
  }

  return (
    <div>
      <button className="btn secondary" type="button" onClick={onBack}>
        Back
      </button>
      <div className="steps" style={{ marginTop: 18 }} data-testid="onboard-steps">
        {[0, 1, 2, 3].map((index) => (
          <span key={index} className={index <= step ? "on" : ""} />
        ))}
      </div>
      {inviteName ? <p className="kicker">Invited by {inviteName}</p> : <p className="kicker">Partner setup</p>}
      {step === 0 ? (
        <>
          <h2>Your name</h2>
          <label>
            Name
            <input data-testid="name-input" value={displayName} onChange={(event) => setDisplayName(event.target.value)} />
          </label>
        </>
      ) : null}
      {step === 1 ? (
        <>
          <h2>How you work</h2>
          <div className="roles">
            {ROLES.map((item) => (
              <button
                key={item}
                type="button"
                className={item === role ? "role selected" : "role"}
                data-testid={`role-${item}`}
                onClick={() => setRole(item)}
              >
                {ROLE_LABELS[item]}
              </button>
            ))}
          </div>
          <label style={{ marginTop: 12 }}>
            Business name
            <input data-testid="business-input" value={businessName} onChange={(event) => setBusinessName(event.target.value)} />
          </label>
        </>
      ) : null}
      {step === 2 ? (
        <>
          <h2>How we reach you</h2>
          <div className="stack">
            <label>
              Email
              <input data-testid="email-input" value={email} onChange={(event) => setEmail(event.target.value)} inputMode="email" />
            </label>
            <label>
              Phone
              <input data-testid="phone-input" value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" />
            </label>
            <label>
              Password
              <input data-testid="password-input" type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
            </label>
          </div>
        </>
      ) : null}
      {step === 3 ? (
        <>
          <h2>Photo</h2>
          <p className="lede">Optional. On a phone, this opens the camera or photo library.</p>
          {photo ? <img className="avatar" src={photo} alt="" /> : null}
          <div className="stack">
            <button
              className="btn secondary"
              type="button"
              data-testid="add-photo"
              onClick={() => {
                void pickPhoto().then((next) => {
                  if (next) setPhoto(next);
                });
                const input = document.createElement("input");
                input.type = "file";
                input.accept = "image/*";
                input.onchange = () => {
                  const file = input.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => setPhoto(String(reader.result || ""));
                  reader.readAsDataURL(file);
                };
                input.click();
              }}
            >
              Add a photo
            </button>
          </div>
        </>
      ) : null}
      {step === 3 ? (
        <label className="lede" style={{ display: "flex", gap: 8, textTransform: "none", letterSpacing: 0, fontWeight: 500 }}>
          <input data-testid="tcpa" type="checkbox" checked={tcpa} onChange={(event) => setTcpa(event.target.checked)} />
          <span>{TCPA_DISCLOSURE}</span>
        </label>
      ) : null}
      {error ? <p className="error">{error}</p> : null}
      <button className="btn" style={{ marginTop: 16, width: "100%" }} data-testid="onboard-next" type="button" onClick={next}>
        {step === 3 ? "Create my code" : "Continue"}
      </button>
    </div>
  );
}

function Shell({
  tab,
  setTab,
  partner,
  stats,
  leads,
  referrerName,
  onShare,
  onOpenReferrer,
  onSignOut,
  onReset,
  onDelete,
  onPhoto,
}: {
  tab: Tab;
  setTab: (tab: Tab) => void;
  partner: DemoPartner;
  stats: { clicks: number; installs: number; signups: number };
  leads: { id: string; displayName: string; status: string; createdAt: string }[];
  referrerName: string | null;
  onShare: () => void;
  onOpenReferrer: () => void;
  onSignOut: () => void;
  onReset: () => void;
  onDelete: () => void;
  onPhoto: () => void;
}) {
  const shareUrl = buildPartnerShareUrl(partner.refCode);
  return (
    <div className="shell">
      <div className="shell-body">
        {tab === "home" ? (
          <div data-testid="partner-home">
            <p className="kicker">{partner.businessName || ROLE_LABELS[partner.role]}</p>
            <h2>{partner.displayName}</h2>
            <div className="card">
              <p className="kicker">Your code</p>
              <div className="code-hero" data-testid="partner-code">
                {partner.refCode}
              </div>
              <p className="lede">
                https://www.thehomefront.ai/p/
                <br />
                {partner.refCode}
              </p>
              <Qr value={shareUrl} />
              <div className="row-actions" style={{ marginTop: 12 }}>
                <button className="btn" type="button" data-testid="share" onClick={onShare}>
                  Share
                </button>
                <button className="btn secondary" type="button" data-testid="copy-code" onClick={() => void copyText(partner.refCode)}>
                  Copy code
                </button>
              </div>
            </div>
          </div>
        ) : null}
        {tab === "referrals" ? (
          <div data-testid="dashboard">
            <p className="kicker">Your network</p>
            <h2>People you&apos;ve invited</h2>
            {referrerName ? <p className="lede">Invited by {referrerName}.</p> : null}
            <div className="stats">
              <div className="stat">
                <b data-testid="stat-clicks">{stats.clicks}</b>
                <span>Clicks</span>
              </div>
              <div className="stat">
                <b data-testid="stat-installs">{stats.installs}</b>
                <span>Installs</span>
              </div>
              <div className="stat">
                <b data-testid="stat-signups">{stats.signups}</b>
                <span>Signups</span>
              </div>
            </div>
            <div className="card">
              {leads.length === 0 ? <p className="lede">No signups yet. Share your code to add the first one.</p> : null}
              {leads.map((lead) => (
                <div className="person" key={lead.id} data-testid="referral-row">
                  <strong>{lead.displayName}</strong>
                  <em>{LEAD_STATUS_LABELS[lead.status] || lead.status}</em>
                </div>
              ))}
            </div>
          </div>
        ) : null}
        {tab === "profile" ? (
          <div>
            <p className="kicker">Profile</p>
            <h2>{partner.displayName}</h2>
            {partner.photoDataUrl ? <img className="avatar" src={partner.photoDataUrl} alt="" /> : null}
            <p className="lede">
              {ROLE_LABELS[partner.role]}
              {partner.businessName ? ` · ${partner.businessName}` : ""}
              <br />
              {partner.email}
              <br />
              {partner.phone}
            </p>
            <div className="stack">
              <button className="btn secondary" type="button" onClick={onPhoto}>
                Update photo
              </button>
              {referrerName ? (
                <button className="btn" type="button" data-testid="open-referrer" onClick={onOpenReferrer}>
                  Open {referrerName}&apos;s dashboard
                </button>
              ) : null}
              <button className="btn secondary" type="button" onClick={onSignOut}>
                Sign out
              </button>
              {DEMO ? (
                <button className="btn secondary" type="button" data-testid="reset-sample" onClick={onReset}>
                  Reset sample data
                </button>
              ) : null}
              <button className="btn secondary" type="button" onClick={onDelete}>
                Delete this account
              </button>
            </div>
          </div>
        ) : null}
      </div>
      <nav className="tabs">
        <button className={tab === "home" ? "on" : ""} data-testid="tab-home" type="button" onClick={() => setTab("home")}>
          Share
        </button>
        <button className={tab === "referrals" ? "on" : ""} data-testid="tab-referrals" type="button" onClick={() => setTab("referrals")}>
          Network
        </button>
        <button className={tab === "profile" ? "on" : ""} data-testid="tab-profile" type="button" onClick={() => setTab("profile")}>
          Profile
        </button>
      </nav>
    </div>
  );
}

function Qr({ value }: { value: string }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    let cancel = false;
    void QRCode.toDataURL(value, { width: 640, margin: 1, color: { dark: "#070b10", light: "#ffffff" } }).then((url) => {
      if (!cancel) setSrc(url);
    });
    return () => {
      cancel = true;
    };
  }, [value]);
  if (!src) return null;
  return (
    <div className="qr-wrap">
      <img src={src} alt="Partner code QR" data-testid="qr" />
    </div>
  );
}

function ShareSheet({ partner, onClose }: { partner: DemoPartner; onClose: () => void }) {
  const url = useMemo(() => buildPartnerShareUrl(partner.refCode), [partner.refCode]);
  const text = "Start a home plan with HomeFront. We'll connect you with a trusted agent where you're headed.";
  const [note, setNote] = useState("");
  return (
    <div className="sheet-backdrop" data-testid="share-sheet" onClick={onClose}>
      <div className="sheet" onClick={(event) => event.stopPropagation()}>
        <p className="kicker">Share</p>
        <h2 style={{ fontSize: 24 }}>Send your link</h2>
        <p className="lede">
          {text} {url}
        </p>
        {note ? <p className="kicker">{note}</p> : null}
        <div className="stack">
          <button
            className="btn"
            type="button"
            data-testid="native-share"
            onClick={() => {
              void shareNative(url, text).then((result) => {
                if (result === "unavailable") {
                  void copyText(url);
                  setNote("Link copied. The phone share sheet opens in the installed app.");
                }
              });
            }}
          >
            Share sheet
          </button>
          <button
            className="btn secondary"
            type="button"
            onClick={() => {
              void copyText(url);
              setNote("Link copied");
            }}
          >
            Copy link
          </button>
          <button
            className="btn secondary"
            type="button"
            onClick={() => {
              void copyText(partner.refCode);
              setNote("Code copied");
            }}
          >
            Copy code
          </button>
          <button className="btn secondary" type="button" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
