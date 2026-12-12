import { useEffect, useState, type ReactNode } from "react";
import { BROKER_DISCLOSURE, TCPA_DISCLOSURE } from "@/lib/compliance";
import { CMA_SAMPLE_PAGES, CMA_SAMPLE_PDF, cmaPitch } from "@/lib/education/cma";
import { PROGRAMS_LAST_CHECKED, programsYouMayQualifyFor, type ProgramAnswers } from "@/lib/education/programs";
import { CREDIT_BUCKETS, READINESS_LABEL, READINESS_PROMISE } from "@/lib/education/readiness";
import { MARKET_AREAS, SAMPLE_MARKET_UPDATES } from "@/lib/market/updates";
import { buildPartnerShareUrl } from "../../lib/referrals/model";
import type { ConsumerRequestKind } from "../../lib/referrals/demoStore";
import { trackContactAction } from "@/lib/contactTracking";
import { SMS_DRAFTS, smsHref } from "@/lib/smsLink";
import { educationQuizStillShown, fitsFor, FIT_FOLLOW_UP, type LoanPath } from "@/lib/education/eligibility";
import { LEADER_PARAGRAPHS, leaderFooter, leaderMortgageLine, leaderTitleLines, mloActiveForBuild } from "@/lib/people/leader";
import type { ConceptId } from "./theme";
import { publicAsset } from "./publicAsset";

const APP_DEMO = import.meta.env.VITE_DEMO !== "false";
const SHOW_MLO = mloActiveForBuild(APP_DEMO);

/** Pier stays the default until a hero is chosen. a1 is the recropped Oceanside pier. */
export const HOME_HERO = "a1";

/** Store builds keep the inset card. The demo review opens on the full-bleed hero. */
export const HOME_LAYOUT = "card" as "card" | "fullbleed" | "rotating";

const HOME_HEROES = {
  a1: publicAsset("/photos/hero-a1.jpg"),
  a2: publicAsset("/photos/hero-a2.jpg"),
  a3: publicAsset("/photos/hero-a3.jpg"),
  a4: publicAsset("/photos/hero-a4.jpg"),
  d1: publicAsset("/photos/hero-d1.jpg"),
  d2: publicAsset("/photos/hero-d2.jpg"),
  d3: publicAsset("/photos/hero-d3.jpg"),
  d4: publicAsset("/photos/hero-d4.jpg"),
  h1: publicAsset("/photos/hero-h1.jpg"),
  h2: publicAsset("/photos/hero-h2.jpg"),
  h3: publicAsset("/photos/hero-h3.jpg"),
  h4: publicAsset("/photos/hero-h4.jpg"),
} as const;

type HomeHeroId = keyof typeof HOME_HEROES;

const HERO_ALIAS: Record<string, HomeHeroId> = { pier: "a1", street: "d1", aerial: "h1" };

/** Bright sky behind the badge. A short top scrim is added only for these. */
const HERO_SHADE: ReadonlySet<HomeHeroId> = new Set(["a1", "a4", "d2", "h2", "h4"]);

const HERO_FOCUS: Record<HomeHeroId, string> = {
  a1: "center 42%",
  a2: "center 58%",
  a3: "center 62%",
  a4: "center 48%",
  d1: "center 55%",
  d2: "center 48%",
  d3: "center 46%",
  d4: "center 52%",
  h1: "center 48%",
  h2: "center 42%",
  h3: "center 28%",
  h4: "center 46%",
};

const REAL_ROTATION: HomeHeroId[] = ["a1", "d3", "h1", "h4", "d1"];

function demoQuery(key: string): string | null {
  if (import.meta.env.VITE_DEMO === "false") return null;
  try {
    return new URLSearchParams(window.location.search).get(key);
  } catch {
    return null;
  }
}

function demoPick<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  const value = demoQuery(key);
  if (value && (allowed as readonly string[]).includes(value)) return value as T;
  if (key === "hero" && value && HERO_ALIAS[value]) return HERO_ALIAS[value] as T;
  return fallback;
}

const HERO_BY_CONCEPT: Record<ConceptId, string> = {
  search: HOME_HEROES[HOME_HERO],
  areas: publicAsset("/photos/oceanside.jpg"),
  quiz: publicAsset("/photos/coast-pier-classic.jpg"),
  bank: publicAsset("/photos/coast-harbor.jpg"),
  feed: publicAsset("/photos/coast-pier.jpg"),
};

export type ConsumerRoute =
  | "home"
  | "explore"
  | "tools"
  | "share"
  | "who"
  | "me"
  | "worth"
  | "analysis"
  | "programs"
  | "homes"
  | "question"
  | "team"
  | "ready"
  | "updates"
  | "qualify";

export const MAIN_TABS: ConsumerRoute[] = ["home", "explore", "tools", "share", "who", "me"];

const JOBS: { route: ConsumerRoute; title: string; detail: string; photo: string }[] = [
  { route: "worth", title: "What's my home worth?", detail: "A local agent will send you a home value estimate.", photo: publicAsset("/photos/hero-spanish.jpg") },
  { route: "analysis", title: "Free market analysis report", detail: "In-depth MLS analysis, free from HomeFront.", photo: publicAsset("/photos/escondido.jpg") },
  { route: "ready", title: "Get ready to buy", detail: READINESS_LABEL, photo: publicAsset("/photos/keys.jpg") },
  { route: "homes", title: "Send me homes for sale in my area", detail: "Tell us the area and what you want to see.", photo: publicAsset("/photos/hero-hills.jpg") },
  { route: "programs", title: "Find programs you may qualify for", detail: "A few questions and links to official pages.", photo: publicAsset("/photos/hero-street.jpg") },
  { route: "updates", title: "Market update", detail: "Area notes. Sample until a real update is posted.", photo: publicAsset("/photos/fallbrook.jpg") },
  { route: "question", title: "Ask a question", detail: "Text, call, or send a note.", photo: publicAsset("/photos/plans.jpg") },
  { route: "team", title: "Meet the team", detail: "Photos and names are on the way.", photo: publicAsset("/photos/vista.jpg") },
];

const AREAS: { name: string; photo: string }[] = [
  { name: "Fallbrook", photo: publicAsset("/photos/fallbrook.jpg") },
  { name: "Temecula", photo: publicAsset("/photos/temecula.jpg") },
  { name: "Oceanside", photo: publicAsset("/photos/oceanside.jpg") },
  { name: "Vista", photo: publicAsset("/photos/vista.jpg") },
  { name: "Murrieta", photo: publicAsset("/photos/murrieta.jpg") },
  { name: "Escondido", photo: publicAsset("/photos/escondido.jpg") },
  { name: "Bonsall", photo: publicAsset("/photos/bonsall.jpg") },
  { name: "San Marcos", photo: publicAsset("/photos/san-marcos.jpg") },
];

const TEAM = [
  { id: "1", title: "REALTOR®" },
  { id: "2", title: "REALTOR®" },
  { id: "3", title: "REALTOR®" },
];

export function ConsumerScreens({
  concept,
  screen,
  partnerCode,
  shareCode,
  onShare,
  onNavigate,
  onPartnerCode,
  onBecomePartner,
  onPartnerHome,
  onSubmit,
}: {
  concept: ConceptId;
  screen: ConsumerRoute;
  partnerCode: string | null;
  shareCode: string | null;
  onShare: () => void;
  onNavigate: (route: ConsumerRoute) => void;
  onPartnerCode: () => void;
  onBecomePartner: () => void;
  onPartnerHome: (() => void) | null;
  onSubmit: (kind: ConsumerRequestKind, name: string, phone: string, note?: string, email?: string) => Promise<string | null>;
}) {
  const [draftAddress, setDraftAddress] = useState("");
  if (screen === "home" || screen === "explore" || screen === "tools" || screen === "share" || screen === "who" || screen === "me") {
    return (
      <Hub
        concept={concept}
        screen={screen}
        partnerCode={partnerCode}
        shareCode={shareCode}
        onShare={onShare}
        onNavigate={onNavigate}
        onPartnerCode={onPartnerCode}
        onBecomePartner={onBecomePartner}
        onPartnerHome={onPartnerHome}
        draftAddress={draftAddress}
        onDraftAddress={setDraftAddress}
        onSubmit={onSubmit}
      />
    );
  }

  return (
    <div>
      <button className="btn secondary" type="button" data-testid="back-home" onClick={() => onNavigate("home")}>Back</button>
      {screen === "worth" ? (
        <Stepper
          testId="home_value"
          title="What's my home worth?"
          promise="A local agent will send you a home value estimate."
          kind="home_value"
          initialValues={draftAddress ? { address: draftAddress } : undefined}
          steps={[
            { title: "Address", fields: [{ name: "address", label: "Property address" }] },
            { title: "The home", fields: [{ name: "type", label: "Home type" }, { name: "timing", label: "When you might sell" }] },
          ]}
          shareCode={shareCode}
          onShare={onShare}
          onSubmit={onSubmit}
        />
      ) : null}
      {screen === "analysis" ? <CmaFlow shareCode={shareCode} onShare={onShare} onSubmit={onSubmit} /> : null}
      {screen === "updates" ? <MarketUpdates partnerCode={partnerCode} shareCode={shareCode} onShare={onShare} onSubmit={onSubmit} /> : null}
      {screen === "ready" ? <ReadyToBuy partnerCode={partnerCode} shareCode={shareCode} onShare={onShare} onSubmit={onSubmit} /> : null}
      {screen === "programs" ? <Programs partnerCode={partnerCode} shareCode={shareCode} onShare={onShare} onSubmit={onSubmit} /> : null}
      {screen === "homes" ? (
        <Stepper
          testId="homes_for_sale"
          title="Homes for sale in my area"
          promise="A local agent will send homes that fit what you describe. This is not a live listing feed."
          kind="homes_for_sale"
          steps={[
            { title: "Area", fields: [{ name: "area", label: "City or neighborhood" }] },
            { title: "What to send", fields: [{ name: "range", label: "Price range, in your own words" }, { name: "beds", label: "Bedrooms" }] },
          ]}
          shareCode={shareCode}
          onShare={onShare}
          onSubmit={onSubmit}
        />
      ) : null}
      {screen === "question" ? <Question shareCode={shareCode} onShare={onShare} onSubmit={onSubmit} /> : null}
      {screen === "team" ? <Team /> : null}
      {screen === "qualify" ? (
        <QualifyFlow shareCode={shareCode} onShare={onShare} onSubmit={onSubmit} mloActive={SHOW_MLO} />
      ) : null}
    </div>
  );
}

function Hub({
  concept,
  screen,
  shareCode,
  onShare,
  onNavigate,
  onPartnerCode,
  onBecomePartner,
  onPartnerHome,
  draftAddress,
  onDraftAddress,
  onSubmit,
}: {
  concept: ConceptId;
  screen: ConsumerRoute;
  partnerCode: string | null;
  shareCode: string | null;
  onShare: () => void;
  onNavigate: (route: ConsumerRoute) => void;
  onPartnerCode: () => void;
  onBecomePartner: () => void;
  onPartnerHome: (() => void) | null;
  draftAddress: string;
  onDraftAddress: (value: string) => void;
  onSubmit: (kind: ConsumerRequestKind, name: string, phone: string, note?: string, email?: string) => Promise<string | null>;
}) {
  if (screen === "explore") {
    return (
      <div data-testid="explore-tab">
        <h1>Explore areas</h1>
        <p className="lede">Photos of the places we work. Market notes stay labeled as samples until a real update is posted.</p>
        <AreaCarousel onOpen={() => onNavigate("updates")} />
        <button className="btn" type="button" onClick={() => onNavigate("updates")}>Open market update</button>
      </div>
    );
  }
  if (screen === "tools") {
    return (
      <div data-testid="tools-tab">
        <h1>Tools</h1>
        <p className="lede">Each one is a short request. A local agent follows up.</p>
        <div className="job-grid">
          {JOBS.map((job) => (
            <JobCard key={job.route} job={job} onOpen={() => onNavigate(job.route)} />
          ))}
        </div>
      </div>
    );
  }
  if (screen === "share") {
    return (
      <div data-testid="share-tab">
        <h1>Share</h1>
        <p className="lede">Your personal link. People who open it stay connected to you.</p>
        <ShareWithFriend code={shareCode} onShare={onShare} />
      </div>
    );
  }
  if (screen === "who") {
    return <WhoWeAre />;
  }
  if (screen === "me") {
    return (
      <div data-testid="profile-tab">
        <h1>Profile</h1>
        <Team />
        <div className="stack" style={{ marginTop: 16 }}>
          {onPartnerHome ? (
            <button className="btn" type="button" onClick={onPartnerHome}>Your partner home</button>
          ) : null}
          <button className="btn secondary" type="button" onClick={onPartnerCode}>I have a partner code</button>
          <button className="btn secondary" type="button" onClick={onBecomePartner}>Become a partner</button>
        </div>
      </div>
    );
  }
  return (
    <ConceptHome
      concept={concept}
      address={draftAddress}
      onAddress={onDraftAddress}
      shareCode={shareCode}
      onShare={onShare}
      onNavigate={onNavigate}
      onPartnerCode={onPartnerCode}
      onBecomePartner={onBecomePartner}
      onPartnerHome={onPartnerHome}
      onSubmit={onSubmit}
    />
  );
}

function startWorth(address: string, onAddress: (value: string) => void, onNavigate: (route: ConsumerRoute) => void) {
  onAddress(address);
  onNavigate("worth");
}

function HomeFoot({
  shareCode,
  onShare,
  onPartnerCode,
  onBecomePartner,
  onPartnerHome,
}: {
  shareCode: string | null;
  onShare: () => void;
  onPartnerCode: () => void;
  onBecomePartner: () => void;
  onPartnerHome: (() => void) | null;
}) {
  return (
    <div className="home-foot">
      <ShareWithFriend code={shareCode} onShare={onShare} />
      <div className="stack" style={{ marginTop: 12 }}>
        <p className="kicker">Partners</p>
        {onPartnerHome ? (
          <button className="btn secondary" type="button" onClick={onPartnerHome}>Your partner home</button>
        ) : null}
        <button className="btn secondary" type="button" data-testid="have-code" onClick={onPartnerCode}>I have a partner code</button>
        <button className="btn secondary" type="button" data-testid="become-partner" onClick={onBecomePartner}>Become a partner</button>
      </div>
      <p className="fine-print">{BROKER_DISCLOSURE}</p>
    </div>
  );
}

function ConceptHome({
  concept,
  address,
  onAddress,
  shareCode,
  onShare,
  onNavigate,
  onPartnerCode,
  onBecomePartner,
  onPartnerHome,
  onSubmit,
}: {
  concept: ConceptId;
  address: string;
  onAddress: (value: string) => void;
  shareCode: string | null;
  onShare: () => void;
  onNavigate: (route: ConsumerRoute) => void;
  onPartnerCode: () => void;
  onBecomePartner: () => void;
  onPartnerHome: (() => void) | null;
  onSubmit: (kind: ConsumerRequestKind, name: string, phone: string, note?: string, email?: string) => Promise<string | null>;
}) {
  const foot = (
    <HomeFoot
      shareCode={shareCode}
      onShare={onShare}
      onPartnerCode={onPartnerCode}
      onBecomePartner={onBecomePartner}
      onPartnerHome={onPartnerHome}
    />
  );
  if (concept === "areas") {
    return (
      <div data-testid="consumer-home">
        <img className="badge-inline" src={publicAsset("/badge.png")} alt="HomeFront" />
        <form
          className="value-card"
          onSubmit={(event) => {
            event.preventDefault();
            startWorth(address, onAddress, onNavigate);
          }}
        >
          <p className="kicker">Home value</p>
          <h1>What's my home worth?</h1>
          <label>
            Property address
            <input data-testid="home-address" value={address} onChange={(event) => onAddress(event.target.value)} placeholder="Street, city" />
          </label>
          <button className="btn" type="submit" data-testid="home-primary" style={{ marginTop: 10 }}>Get my home value</button>
        </form>
        <div className="map-band">
          <img src={HERO_BY_CONCEPT.areas} alt="" />
          <div className="area-chips">
            {AREAS.map((area) => (
              <button key={area.name} type="button" onClick={() => onNavigate("updates")}>{area.name}</button>
            ))}
          </div>
        </div>
        <button className="btn secondary" type="button" onClick={() => onNavigate("updates")}>Market updates by area</button>
        <div data-testid="home-tools">
        <h2 className="section-title">Quick actions</h2>
        <div className="chip-row">
          <button type="button" data-testid="tile-worth" onClick={() => startWorth(address, onAddress, onNavigate)}>Home value</button>
          <button type="button" data-testid="tile-analysis" onClick={() => onNavigate("analysis")}>Free CMA</button>
          <button type="button" data-testid="tile-qualify" onClick={() => onNavigate("qualify")}>You may qualify</button>
          <a href={smsHref(SMS_DRAFTS.general)} onClick={() => trackContactAction("sms")}>Text</a>
          <a href="tel:+14424368161" onClick={() => trackContactAction("call")}>Call</a>
          <button type="button" onClick={onShare}>Share</button>
        </div>
        </div>
        {foot}
      </div>
    );
  }
  if (concept === "quiz") {
    return (
      <div data-testid="consumer-home">
        <section className="quiz-home">
          <img className="badge-inline" src={publicAsset("/badge.png")} alt="HomeFront" />
          <p className="kicker">Step 1 of 3</p>
          <div className="steps" aria-hidden="true"><span className="on" /><span /><span /></div>
          <h1>See what you may qualify for</h1>
          <p className="lede">A few questions, then the property address and a way to reach you. Educational only. This is not an application.</p>
          <button className="btn" type="button" data-testid="home-primary" onClick={() => onNavigate("qualify")}>See what you may qualify for</button>
        </section>
        <ul className="trust-row">
          <li>Equal Housing Opportunity</li>
          <li>Licensed California agent</li>
          <li>A local agent follows up</li>
        </ul>
        <h2 className="section-title">Other tools</h2>
        <div data-testid="home-tools">
          <button className="text-row" type="button" data-testid="tile-qualify" onClick={() => onNavigate("qualify")}>See what you may qualify for</button>
          <button className="text-row" type="button" data-testid="tile-worth" onClick={() => onNavigate("worth")}>What's my home worth?</button>
          {JOBS.filter((job) => job.route !== "worth").map((job) => (
            <button key={job.route} className="text-row" type="button" data-testid={`tile-${job.route}`} onClick={() => onNavigate(job.route)}>{job.title}</button>
          ))}
        </div>
        {foot}
      </div>
    );
  }
  if (concept === "bank") {
    const hour = new Date().getHours();
    const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
    return (
      <div data-testid="consumer-home">
        <header className="bank-header">
          <img className="badge-inline" src={publicAsset("/badge.png")} alt="HomeFront" />
          <p className="kicker">{greeting}</p>
          <h1>Your home plan</h1>
          <button className="btn" type="button" data-testid="home-primary" onClick={() => onNavigate("worth")}>What's my home worth</button>
        </header>
        <div className="icon-grid" data-testid="home-tools">
          <button type="button" data-testid="tile-worth" onClick={() => onNavigate("worth")}>
            <IconHome />
            Home value
          </button>
          <button type="button" data-testid="tile-analysis" onClick={() => onNavigate("analysis")}>
            <IconGrid />
            Free CMA
          </button>
          <a href={smsHref(SMS_DRAFTS.general)} onClick={() => trackContactAction("sms")}>
            <IconChat />
            Text
          </a>
          <a href="tel:+14424368161" onClick={() => trackContactAction("call")}>
            <IconPhone />
            Call
          </a>
          <button type="button" onClick={onShare}>
            <IconShare />
            Share
          </button>
        </div>
        <div className="stack">
          <button className="stack-card" type="button" data-testid="tile-qualify" onClick={() => onNavigate("qualify")}>
            <strong>See what you may qualify for</strong>
            <span>Educational questions. A licensed loan officer follows up.</span>
          </button>
          <button className="stack-card" type="button" onClick={() => onNavigate("updates")}>
            <strong>Market updates by area</strong>
            <span>Sample notes until a real update is posted.</span>
          </button>
          <button className="stack-card" type="button" data-testid="tile-homes" onClick={() => onNavigate("homes")}>
            <strong>Homes for sale in my area</strong>
            <span>Tell us the area and what you want to see.</span>
          </button>
          <button className="stack-card" type="button" data-testid="tile-question" onClick={() => onNavigate("question")}>
            <strong>Ask a question</strong>
            <span>Text, call, or send a note.</span>
          </button>
        </div>
        {foot}
      </div>
    );
  }
  if (concept === "feed") {
    return (
      <div data-testid="consumer-home">
        <article className="feed-hero">
          <img className="hero-photo" src={HERO_BY_CONCEPT.feed} alt="" />
          <div className="feed-hero-copy">
            <img className="badge-inline" src={publicAsset("/badge.png")} alt="HomeFront" />
            <h1>What's my home worth?</h1>
            <p className="lede">A local agent will send you a home value estimate.</p>
            <button className="btn" type="button" data-testid="home-primary" onClick={() => onNavigate("worth")}>Get my home value</button>
          </div>
        </article>
        <div className="feed-list" data-testid="home-tools">
          <button className="qualify-card" type="button" data-testid="tile-qualify" onClick={() => onNavigate("qualify")}>
            <strong>See what you may qualify for</strong>
            <span>Educational only. Then your address and a way to reach you.</span>
          </button>
          {JOBS.map((job) => (
            <JobCard key={job.route} job={job} testId={`tile-${job.route}`} onOpen={() => onNavigate(job.route)} />
          ))}
        </div>
        {foot}
      </div>
    );
  }
  return (
    <SearchHome
      address={address}
      onAddress={onAddress}
      shareCode={shareCode}
      onShare={onShare}
      onNavigate={onNavigate}
      onSubmit={onSubmit}
      foot={foot}
    />
  );
}

const BUY_AREAS = ["Fallbrook", "Temecula", "Oceanside", "Carlsbad", "San Marcos"];
const BUY_BEDS = ["1+", "2+", "3+", "4+"];
const BUY_TIMELINES = ["ASAP", "1-3 months", "3-6 months", "Just looking"];

function SearchHome({
  address,
  onAddress,
  shareCode,
  onShare,
  onNavigate,
  onSubmit,
  foot,
}: {
  address: string;
  onAddress: (value: string) => void;
  shareCode: string | null;
  onShare: () => void;
  onNavigate: (route: ConsumerRoute) => void;
  onSubmit: (kind: ConsumerRequestKind, name: string, phone: string, note?: string, email?: string) => Promise<string | null>;
  foot: ReactNode;
}) {
  const [tab, setTab] = useState<"buy" | "sell" | "qualify">("buy");
  const [buyStep, setBuyStep] = useState<"search" | "contact" | "done">("search");
  const [area, setArea] = useState("");
  const [beds, setBeds] = useState("");
  const [timeline, setTimeline] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [tcpa, setTcpa] = useState(false);
  const [error, setError] = useState("");
  const [layout] = useState(() =>
    demoPick("layout", ["card", "fullbleed", "rotating"] as const, APP_DEMO ? "fullbleed" : HOME_LAYOUT),
  );
  const [heroPick, setHeroPick] = useState(() => demoPick("hero", Object.keys(HOME_HEROES) as HomeHeroId[], HOME_HERO));
  const capture = demoQuery("capture") === "1";
  const [rotateIndex, setRotateIndex] = useState(0);
  useEffect(() => {
    if (layout !== "rotating") return;
    const timer = window.setInterval(() => setRotateIndex((index) => (index + 1) % REAL_ROTATION.length), 4000);
    return () => window.clearInterval(timer);
  }, [layout]);
  const heroId: HomeHeroId = layout === "rotating" ? REAL_ROTATION[rotateIndex] : heroPick;
  const fullBleed = layout === "fullbleed";
  const headline = tab === "sell" ? "What's my home worth?" : tab === "qualify" ? "See what you may qualify for" : "Find your next home";
  return (
    <div data-testid="consumer-home">
      <section className={fullBleed ? "search-hero layout-fullbleed" : "search-hero"} data-shade={fullBleed && HERO_SHADE.has(heroId) ? "top" : undefined}>
        <img className="hero-photo" data-testid="home-hero" data-hero={heroId} src={HOME_HEROES[heroId]} alt="" style={{ objectPosition: HERO_FOCUS[heroId] }} />
        <div className="hero-overlay">
        <img className="hero-badge" src={publicAsset("/badge.png")} alt="HomeFront" />
        {fullBleed ? <p className="hero-line">{headline}</p> : null}
        <div className="search-panel" data-testid="lead-card">
          <div className="lead-tabs" role="tablist">
            {(["buy", "sell", "qualify"] as const).map((id) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                className={tab === id ? "on" : ""}
                data-testid={`lead-tab-${id}`}
                onClick={() => {
                  setTab(id);
                  setError("");
                }}
              >
                {id === "buy" ? "Buy" : id === "sell" ? "Sell" : "Qualify"}
              </button>
            ))}
          </div>
          {tab === "buy" && buyStep === "done" ? (
            <div data-testid="buy-done">
              <h1>Request received</h1>
              <p className="lede">A local agent will send homes that fit what you describe. This is not a live listing feed.</p>
              <ShareWithFriend code={shareCode} onShare={onShare} />
              <p className="lede">{BROKER_DISCLOSURE}</p>
            </div>
          ) : null}
          {tab === "buy" && buyStep === "contact" ? (
            <form
              data-testid="home-buy-contact"
              onSubmit={(event) => {
                event.preventDefault();
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
                  setError("Enter a valid email.");
                  return;
                }
                if (!tcpa) {
                  setError("Consent is required.");
                  return;
                }
                const note = [
                  area.trim() ? `Area: ${area.trim()}` : "",
                  beds ? `Bedrooms: ${beds}` : "",
                  timeline ? `Timeline: ${timeline}` : "",
                  shareCode ? `Share ${shareCode}` : "",
                ].filter(Boolean).join(" · ");
                void onSubmit("homes_for_sale", name, phone, note, email).then((failure) => {
                  if (failure) setError(failure);
                  else setBuyStep("done");
                });
              }}
            >
              <h1>How to reach you</h1>
              <label>
                Name
                <input data-testid="lead-name" value={name} onChange={(event) => setName(event.target.value)} />
              </label>
              <label>
                Phone
                <input data-testid="lead-phone" value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" />
              </label>
              <label>
                Email
                <input data-testid="lead-email" value={email} onChange={(event) => setEmail(event.target.value)} inputMode="email" />
              </label>
              <p className="kicker">Bedrooms, optional</p>
              <div className="chip-line">
                {BUY_BEDS.map((choice) => (
                  <button key={choice} type="button" className={beds === choice ? "on" : ""} onClick={() => setBeds(choice)}>{choice}</button>
                ))}
              </div>
              <p className="kicker">Timeline, optional</p>
              <div className="chip-line">
                {BUY_TIMELINES.map((choice) => (
                  <button key={choice} type="button" className={timeline === choice ? "on" : ""} onClick={() => setTimeline(choice)}>{choice}</button>
                ))}
              </div>
              <Consent checked={tcpa} onChange={setTcpa} />
              {error ? <p className="error">{error}</p> : null}
              <button className="btn" type="submit" data-testid="buy-send-contact">Send me homes</button>
            </form>
          ) : null}
          {tab === "buy" && buyStep === "search" ? (
            <form
              data-testid="home-buy-tab"
              onSubmit={(event) => {
                event.preventDefault();
                if (!area.trim()) {
                  setError("Enter a city or area.");
                  return;
                }
                setError("");
                setBuyStep("contact");
              }}
            >
              {fullBleed ? null : <h1>Find your next home</h1>}
              <label>
                City or area
                <input data-testid="buy-area" value={area} onChange={(event) => setArea(event.target.value)} placeholder="City or neighborhood" />
              </label>
              <div className="chip-scroll">
                {BUY_AREAS.map((city) => (
                  <button key={city} type="button" className={area === city ? "on" : ""} onClick={() => setArea(city)}>{city}</button>
                ))}
              </div>
              {error ? <p className="error">{error}</p> : null}
              <button className="btn" type="submit" data-testid="home-primary">Send me homes</button>
            </form>
          ) : null}
          {tab === "sell" ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                startWorth(address, onAddress, onNavigate);
              }}
            >
              {fullBleed ? null : <h1>What's my home worth?</h1>}
              <label>
                Property address
                <input data-testid="home-address" value={address} onChange={(event) => onAddress(event.target.value)} placeholder="Enter a home address" />
              </label>
              <button className="btn" type="submit" data-testid="sell-primary">What's my home worth</button>
            </form>
          ) : null}
          {tab === "qualify" ? (
            <div data-testid="home-qualify-tab">
              {fullBleed ? null : <h1>See what you may qualify for</h1>}
              <button className="btn" type="button" data-testid="qualify-start" onClick={() => onNavigate("qualify")}>
                See what you may qualify for
              </button>
            </div>
          ) : null}
        </div>
        </div>
      </section>
      {APP_DEMO && !capture ? (
        <div className="hero-picker" data-testid="hero-picker">
          {(Object.keys(HOME_HEROES) as HomeHeroId[]).map((id) => (
            <button key={id} type="button" className={heroId === id ? "on" : ""} onClick={() => setHeroPick(id)}>
              {id.toUpperCase()}
            </button>
          ))}
        </div>
      ) : null}
      <div className="quick-row" data-testid="quick-actions">
        <button type="button" onClick={() => { setTab("buy"); setBuyStep("search"); }}>
          <IconHome />
          Homes for sale
        </button>
        <button type="button" onClick={() => setTab("sell")}>
          <IconHome />
          Home value
        </button>
        <button type="button" onClick={() => onNavigate("analysis")}>
          <IconGrid />
          Free CMA
        </button>
        <a href={smsHref(SMS_DRAFTS.general)} onClick={() => trackContactAction("sms")}>
          <IconChat />
          Text us
        </a>
        <a href="tel:+14424368161" onClick={() => trackContactAction("call")}>
          <IconPhone />
          Call
        </a>
      </div>
      <div data-testid="home-tools">
        <h2 className="section-title">Start here</h2>
        <div className="h-scroll">
          <button className="job-card" type="button" data-testid="tile-qualify" onClick={() => onNavigate("qualify")}>
            <img src={publicAsset("/photos/oceanside.jpg")} alt="" />
            <span className="job-copy">
              <strong>See what you may qualify for</strong>
              <span>Educational questions, then a follow-up.</span>
            </span>
          </button>
          {JOBS.map((job) => (
            <JobCard key={job.route} job={job} testId={`tile-${job.route}`} onOpen={() => onNavigate(job.route)} />
          ))}
        </div>
      </div>
      <h2 className="section-title">Areas</h2>
      <AreaCarousel onOpen={() => onNavigate("updates")} />
      {foot}
    </div>
  );
}

function JobCard({
  job,
  testId,
  onOpen,
}: {
  job: (typeof JOBS)[number];
  testId?: string;
  onOpen: () => void;
}) {
  return (
    <button className="job-card" type="button" data-testid={testId} onClick={onOpen}>
      <img src={job.photo} alt="" />
      <span className="job-copy">
        <strong>{job.title}</strong>
        <span>{job.detail}</span>
      </span>
    </button>
  );
}

function AreaCarousel({ onOpen }: { onOpen: () => void }) {
  return (
    <div className="carousel" data-testid="area-carousel">
      {AREAS.map((area) => (
        <button key={area.name} className="area-card" type="button" onClick={onOpen}>
          <img src={area.photo} alt="" />
          <span>{area.name}</span>
        </button>
      ))}
    </div>
  );
}

export function TabBar({ route, onNavigate }: { route: ConsumerRoute; onNavigate: (route: ConsumerRoute) => void }) {
  const tabs: { id: ConsumerRoute; label: string }[] = [
    { id: "home", label: "Home" },
    { id: "explore", label: "Explore" },
    { id: "tools", label: "Tools" },
    { id: "share", label: "Share" },
    { id: "who", label: "Who we are" },
    { id: "me", label: "Profile" },
  ];
  return (
    <nav className="tabbar" data-testid="tabbar">
      {tabs.map((tab) => (
        <button key={tab.id} type="button" className={route === tab.id ? "on" : ""} data-testid={`tab-${tab.id}`} onClick={() => onNavigate(tab.id)}>
          {tab.id === "home" ? <IconHome /> : null}
          {tab.id === "explore" ? <IconPin /> : null}
          {tab.id === "tools" ? <IconGrid /> : null}
          {tab.id === "share" ? <IconShare /> : null}
          {tab.id === "who" ? <IconPeople /> : null}
          {tab.id === "me" ? <IconPerson /> : null}
          {tab.label}
        </button>
      ))}
    </nav>
  );
}

function IconHome() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" />
    </svg>
  );
}
function IconPhone() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M7 3h3l1.5 4-2 1.5a12 12 0 0 0 6 6L17 13l4 1.5V18a2 2 0 0 1-2 2A15 15 0 0 1 4 5a2 2 0 0 1 2-2Z" />
    </svg>
  );
}
function IconChat() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M5 6h14v9H8l-3 3V6Z" />
    </svg>
  );
}
function IconPin() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z" />
      <circle cx="12" cy="11" r="2" />
    </svg>
  );
}
function IconGrid() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="4" y="4" width="6" height="6" rx="1" />
      <rect x="14" y="4" width="6" height="6" rx="1" />
      <rect x="4" y="14" width="6" height="6" rx="1" />
      <rect x="14" y="14" width="6" height="6" rx="1" />
    </svg>
  );
}
function IconShare() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="6" cy="12" r="2" />
      <circle cx="17" cy="6" r="2" />
      <circle cx="17" cy="18" r="2" />
      <path d="m8 11 7-4M8 13l7 4" />
    </svg>
  );
}
function IconPeople() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="9" cy="9" r="2.2" />
      <circle cx="16" cy="10" r="1.8" />
      <path d="M4.5 18c.8-2.2 2.4-3.3 4.5-3.3s3.7 1.1 4.5 3.3M14 18c.4-1.4 1.4-2.2 2.8-2.2 1.2 0 2.1.6 2.7 1.8" />
    </svg>
  );
}
function IconPerson() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="8" r="3" />
      <path d="M5 19c1.5-3 3.8-4.5 7-4.5S17.5 16 19 19" />
    </svg>
  );
}

function Stepper({
  testId,
  title,
  promise,
  kind,
  steps,
  shareCode,
  onShare,
  onSubmit,
  initialValues,
}: {
  testId: string;
  title: string;
  promise: string;
  kind: ConsumerRequestKind;
  steps: { title: string; fields: { name: string; label: string }[] }[];
  shareCode: string | null;
  onShare: () => void;
  onSubmit: (kind: ConsumerRequestKind, name: string, phone: string, note?: string) => Promise<string | null>;
  initialValues?: Record<string, string>;
}) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [tcpa, setTcpa] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [values, setValues] = useState<Record<string, string>>(initialValues || {});
  const last = steps.length;

  if (done) {
    return (
      <div data-testid={`${testId}-done`}>
        <h2>Request received</h2>
        <p className="lede">{promise}</p>
        <ShareWithFriend code={shareCode} onShare={onShare} />
        <p className="lede">{BROKER_DISCLOSURE}</p>
      </div>
    );
  }

  return (
    <div data-testid={`${testId}-form`}>
      <div className="steps" data-testid="flow-steps">
        {Array.from({ length: last + 1 }, (_, index) => (
          <span key={index} className={index <= step ? "on" : ""} />
        ))}
      </div>
      <h2>{title}</h2>
      <p className="lede">{promise}</p>
      {step < last ? (
        <div className="stack">
          <p className="kicker">{steps[step].title}</p>
          {steps[step].fields.map((field) => (
            <label key={field.name}>
              {field.label}
              <input
                data-testid={`field-${field.name}`}
                value={values[field.name] || ""}
                onChange={(event) => setValues((current) => ({ ...current, [field.name]: event.target.value }))}
              />
            </label>
          ))}
          <button className="btn" type="button" data-testid="flow-next" onClick={() => setStep(step + 1)}>Continue</button>
        </div>
      ) : (
        <form
          className="stack"
          onSubmit={(event) => {
            event.preventDefault();
            if (!tcpa) {
              setError("Consent is required.");
              return;
            }
            const note = steps
              .flatMap((item) => item.fields)
              .map((field) => values[field.name]?.trim())
              .filter(Boolean)
              .join(" · ");
            void onSubmit(kind, name, phone, note || undefined).then((failure) => {
              if (failure) setError(failure);
              else setDone(true);
            });
          }}
        >
          <p className="kicker">How to reach you</p>
          <label>
            Name
            <input data-testid="lead-name" value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <label>
            Phone
            <input data-testid="lead-phone" value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" />
          </label>
          <Consent checked={tcpa} onChange={setTcpa} />
          {error ? <p className="error">{error}</p> : null}
          <button className="btn" type="submit" data-testid="flow-send">Send request</button>
        </form>
      )}
      <p className="lede">{BROKER_DISCLOSURE}</p>
    </div>
  );
}

function Consent({ checked, onChange }: { checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="lede" style={{ display: "flex", gap: 8, textTransform: "none", letterSpacing: 0, fontWeight: 500 }}>
      <input data-testid="tcpa" type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>{TCPA_DISCLOSURE}</span>
    </label>
  );
}

function ReadyToBuy({
  partnerCode,
  shareCode,
  onShare,
  onSubmit,
}: {
  partnerCode: string | null;
  shareCode: string | null;
  onShare: () => void;
  onSubmit: (kind: ConsumerRequestKind, name: string, phone: string, note?: string) => Promise<string | null>;
}) {
  const [step, setStep] = useState(0);
  const [credit, setCredit] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [tcpa, setTcpa] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  if (done) {
    return (
      <div data-testid="buy_readiness-done">
        <h2>Request received</h2>
        <p className="lede">{READINESS_PROMISE}</p>
        <p className="lede">{READINESS_LABEL}</p>
        <ShareWithFriend code={shareCode} onShare={onShare} />
        <p className="lede">{BROKER_DISCLOSURE}</p>
      </div>
    );
  }
  return (
    <div data-testid="buy_readiness-form">
      <div className="steps">{[0, 1, 2].map((index) => <span key={index} className={index <= step ? "on" : ""} />)}</div>
      <p className="kicker">{READINESS_LABEL}</p>
      <h2>Get ready to buy</h2>
      <p className="lede">{READINESS_PROMISE} {partnerCode ? `Partner code ${partnerCode} stays with this request.` : ""}</p>
      {step === 0 ? (
        <div className="stack">
          <label>Goals<input data-testid="field-goals" /></label>
          <label>Timeline<input data-testid="field-timeline" /></label>
          <button className="btn" type="button" data-testid="flow-next" onClick={() => setStep(1)}>Continue</button>
        </div>
      ) : null}
      {step === 1 ? (
        <div className="stack">
          <label>Area<input data-testid="field-area" /></label>
          <label className="lede" style={{ display: "flex", gap: 8, textTransform: "none", letterSpacing: 0 }}>
            <input type="checkbox" /> <span>First-time buyer</span>
          </label>
          <label className="lede" style={{ display: "flex", gap: 8, textTransform: "none", letterSpacing: 0 }}>
            <input type="checkbox" /> <span>Military or veteran</span>
          </label>
          <p className="kicker">Rough credit</p>
          {CREDIT_BUCKETS.map((bucket) => (
            <button key={bucket} type="button" className={credit === bucket ? "role selected" : "role"} onClick={() => setCredit(bucket)}>{bucket}</button>
          ))}
          <button className="btn" type="button" data-testid="flow-next" onClick={() => setStep(2)}>Continue</button>
        </div>
      ) : null}
      {step === 2 ? (
        <form
          className="stack"
          onSubmit={(event) => {
            event.preventDefault();
            if (!tcpa) {
              setError("Consent is required.");
              return;
            }
            void onSubmit("buy_readiness", name, phone).then((failure) => {
              if (failure) setError(failure);
              else setDone(true);
            });
          }}
        >
          <label>Name<input data-testid="lead-name" value={name} onChange={(event) => setName(event.target.value)} /></label>
          <label>Phone<input data-testid="lead-phone" value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" /></label>
          <Consent checked={tcpa} onChange={setTcpa} />
          {error ? <p className="error">{error}</p> : null}
          <button className="btn" type="submit" data-testid="flow-send">Send request</button>
        </form>
      ) : null}
      <p className="lede">{BROKER_DISCLOSURE}</p>
    </div>
  );
}

function Programs({
  partnerCode,
  shareCode,
  onShare,
  onSubmit,
}: {
  partnerCode: string | null;
  shareCode: string | null;
  onShare: () => void;
  onSubmit: (kind: ConsumerRequestKind, name: string, phone: string, note?: string) => Promise<string | null>;
}) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<ProgramAnswers>({ veteran: false, california: false, firstHome: false });
  const matches = programsYouMayQualifyFor(answers);
  return (
    <div data-testid="programs-screen">
      <div className="steps">{[0, 1, 2].map((index) => <span key={index} className={index <= step ? "on" : ""} />)}</div>
      <h2>Find programs you may qualify for</h2>
      <p className="lede">Educational only. Results say you may qualify and link to the official page.</p>
      {step === 0 ? (
        <div className="stack">
          <Check label="I am a service member, veteran, or surviving spouse." checked={answers.veteran} onChange={(veteran) => setAnswers({ ...answers, veteran })} />
          <Check label="The home is in California." checked={answers.california} onChange={(california) => setAnswers({ ...answers, california })} />
          <Check label="This would be my first home." checked={answers.firstHome} onChange={(firstHome) => setAnswers({ ...answers, firstHome })} />
          <button className="btn" type="button" data-testid="see-programs" onClick={() => setStep(1)}>See programs</button>
        </div>
      ) : null}
      {step === 1 ? (
        <div data-testid="program-results" className="stack">
          <p className="lede">Last checked {PROGRAMS_LAST_CHECKED}.</p>
          {matches.length === 0 ? <p className="lede">No program on this list matches those answers. A local agent can still talk it through.</p> : null}
          {matches.map((program) => (
            <div className="card" key={program.id}>
              <strong>{program.name}</strong>
              <p className="lede">{program.summary}</p>
              <a href={program.officialUrl}>Official page</a>
            </div>
          ))}
          <button className="btn" type="button" data-testid="flow-next" onClick={() => setStep(2)}>Continue</button>
        </div>
      ) : null}
      {step === 2 ? (
        <Stepper
          testId="programs"
          title="Ask an agent about these"
          promise={partnerCode ? `This note stays with partner code ${partnerCode}.` : "A local agent can follow up."}
          kind="programs"
          steps={[]}
          shareCode={shareCode}
          onShare={onShare}
          onSubmit={onSubmit}
        />
      ) : null}
      <p className="lede">{BROKER_DISCLOSURE}</p>
    </div>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="lede" style={{ display: "flex", gap: 8, textTransform: "none", letterSpacing: 0 }}>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

function Question({
  shareCode,
  onShare,
  onSubmit,
}: {
  shareCode: string | null;
  onShare: () => void;
  onSubmit: (kind: ConsumerRequestKind, name: string, phone: string, note?: string) => Promise<string | null>;
}) {
  return (
    <div data-testid="question-screen">
      <h2>Ask a question</h2>
      <div className="stack">
        {([
          ["seller", SMS_DRAFTS.seller],
          ["buyer", SMS_DRAFTS.buyer],
          ["general", SMS_DRAFTS.general],
        ] as const).map(([key, draft]) => (
          <a key={key} className="btn sms" href={smsHref(draft)} onClick={() => trackContactAction("sms")}>
            <span className="sms-label">Text 442-436-8161</span>
            <span className="sms-draft">{draft}</span>
          </a>
        ))}
        <a className="btn secondary" href="tel:+14424368161" onClick={() => trackContactAction("call")}>Call 442-436-8161</a>
      </div>
      <Stepper
        testId="question"
        title="Or send a note"
        promise="A local agent will reply."
        kind="question"
        steps={[{ title: "Your question", fields: [{ name: "question", label: "Question" }] }]}
        shareCode={shareCode}
        onShare={onShare}
        onSubmit={onSubmit}
      />
    </div>
  );
}

const PATH_CHOICES: { id: LoanPath; label: string }[] = [
  { id: "purchase", label: "Purchase" },
  { id: "refinance", label: "Refinance" },
  { id: "va", label: "VA" },
  { id: "fha", label: "FHA" },
  { id: "first_time", label: "First-time buyer" },
  { id: "reverse", label: "Reverse mortgage (HECM), homeowners 62+" },
];

function QualifyFlow({
  shareCode,
  onShare,
  onSubmit,
  mloActive,
}: {
  shareCode: string | null;
  onShare: () => void;
  onSubmit: (kind: ConsumerRequestKind, name: string, phone: string, note?: string) => Promise<string | null>;
  mloActive: boolean;
}) {
  const [step, setStep] = useState(0);
  const [paths, setPaths] = useState<LoanPath[]>(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem("hf_qualify_start") || "[]") as LoanPath[];
      sessionStorage.removeItem("hf_qualify_start");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [veteran, setVeteran] = useState(false);
  const [age62, setAge62] = useState(false);
  const [primaryResidence, setPrimaryResidence] = useState(false);
  const [meaningfulEquity, setMeaningfulEquity] = useState(false);
  const [error, setError] = useState("");
  const fits = fitsFor({ paths, veteran, age62, primaryResidence, meaningfulEquity });
  function toggle(id: LoanPath) {
    setPaths((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }
  if (!educationQuizStillShown(mloActive)) {
    return (
      <div data-testid="qualify-replaced">
        <h2>See what you may qualify for</h2>
        <p className="lede">A lender flow is ready to replace this quiz.</p>
      </div>
    );
  }
  return (
    <div data-testid="qualify-flow">
      <div className="steps">{[0, 1, 2].map((index) => <span key={index} className={index <= step ? "on" : ""} />)}</div>
      <h2>See what you may qualify for</h2>
      <p className="lede">Educational only. These questions do not decide eligibility.</p>
      {step === 0 ? (
        <div className="stack">
          {PATH_CHOICES.map((choice) => (
            <button key={choice.id} type="button" className={paths.includes(choice.id) ? "role selected" : "role"} onClick={() => toggle(choice.id)}>
              {choice.label}
            </button>
          ))}
          {error ? <p className="error">{error}</p> : null}
          <button className="btn" type="button" data-testid="qualify-next" onClick={() => {
            if (paths.length === 0) {
              setError("Choose at least one.");
              return;
            }
            setError("");
            setStep(1);
          }}>Continue</button>
        </div>
      ) : null}
      {step === 1 ? (
        <div className="stack" data-testid="qualify-basics">
          <Check label="This would be my primary residence." checked={primaryResidence} onChange={setPrimaryResidence} />
          {paths.includes("va") ? <Check label="I am a service member, veteran, or surviving spouse." checked={veteran} onChange={setVeteran} /> : null}
          {paths.includes("reverse") ? (
            <>
              <Check label="I am 62 or older." checked={age62} onChange={setAge62} />
              <Check label="I have meaningful equity in the home." checked={meaningfulEquity} onChange={setMeaningfulEquity} />
            </>
          ) : null}
          <button className="btn" type="button" data-testid="qualify-results" onClick={() => setStep(2)}>See results</button>
        </div>
      ) : null}
      {step === 2 ? (
        <div data-testid="qualify-result">
          <p className="kicker">You may be a fit for</p>
          {fits.length === 0 ? <p className="lede">None of the basics matched those answers. A local agent can still talk it through.</p> : null}
          {fits.map((fit) => (
            <div className="card" key={fit.id}>
              <strong>{fit.name}</strong>
              <p className="lede">{fit.because}</p>
            </div>
          ))}
          <p className="lede">{FIT_FOLLOW_UP}</p>
          <p className="lede" data-testid="qualify-mortgage-line">{leaderMortgageLine(mloActive)}</p>
          <Stepper
            testId="eligibility"
            title="Ask for a follow-up"
            promise={shareCode ? `This note stays with your link ${shareCode}.` : "A local agent can follow up."}
            kind="eligibility"
            steps={[{ title: "Address", fields: [{ name: "address", label: "Property address" }] }]}
            shareCode={shareCode}
            onShare={onShare}
            onSubmit={onSubmit}
          />
        </div>
      ) : null}
      <p className="lede">{BROKER_DISCLOSURE}</p>
    </div>
  );
}

function WhoWeAre() {
  return (
    <div data-testid="who-tab">
      <h1>Who we are</h1>
      <img className="portrait" data-testid="leader-photo" src={publicAsset("/photos/kienan.jpg")} alt="Kienan Wubs" />
      <h2>Kienan Wubs</h2>
      {leaderTitleLines(SHOW_MLO).map((line) => (
        <p className="broker-line" key={line}>{line}</p>
      ))}
      {LEADER_PARAGRAPHS.map((paragraph) => (
        <p className="lede" key={paragraph.slice(0, 32)}>{paragraph}</p>
      ))}
      <p className="lede" data-testid="mortgage-line">{leaderMortgageLine(SHOW_MLO)}</p>
      <h2>The team</h2>
      <p className="broker-line">Brokered by Stemmerman Realty Group</p>
      <p className="team-name">HomeFront Realty Group</p>
      <div className="stack">
        {TEAM.map((member) => (
          <div className="card" key={member.id} data-testid="team-card">
            <div className="team-photo">Photo coming soon</div>
            <strong style={{ display: "block", marginTop: 10 }}>Team member</strong>
            <span className="lede">{member.title}</span>
          </div>
        ))}
      </div>
      <div className="stack" style={{ marginTop: 16 }}>
        <a className="btn" href={smsHref(SMS_DRAFTS.general)} onClick={() => trackContactAction("sms")}>Text 442-436-8161</a>
        <a className="btn secondary" href="tel:+14424368161" onClick={() => trackContactAction("call")}>Call 442-436-8161</a>
      </div>
      <p className="fine-print" data-testid="who-footer">{leaderFooter(SHOW_MLO)}</p>
    </div>
  );
}

function Team() {
  return (
    <div data-testid="team-screen">
      <h2>Meet the team</h2>
      <p className="lede">Names and photos will be added here. Placeholders stay until then.</p>
      <div className="stack">
        {TEAM.map((member) => (
          <div className="card" key={member.id} data-testid="team-card">
            <div className="avatar" style={{ display: "grid", placeItems: "center", fontSize: 11, textAlign: "center", padding: 8 }}>Photo coming soon</div>
            <strong style={{ display: "block", marginTop: 8 }}>Team member</strong>
            <span className="lede">{member.title}</span>
          </div>
        ))}
      </div>
      <p className="lede" style={{ fontSize: 14 }}>{BROKER_DISCLOSURE}</p>
    </div>
  );
}

function ShareWithFriend({ code, onShare }: { code: string | null; onShare: () => void }) {
  if (!code) return null;
  return (
    <div className="card" data-testid="share-friend">
      <strong>Share with a friend</strong>
      <p className="lede">Your personal link. People who open it stay connected to you.</p>
      <p className="lede">{buildPartnerShareUrl(code)}</p>
      <button className="btn secondary" type="button" data-testid="share-friend-button" onClick={onShare}>Share with a friend</button>
    </div>
  );
}

function CmaFlow({
  shareCode,
  onShare,
  onSubmit,
}: {
  shareCode: string | null;
  onShare: () => void;
  onSubmit: (kind: ConsumerRequestKind, name: string, phone: string, note?: string) => Promise<string | null>;
}) {
  const [view, setView] = useState<"pitch" | "sample" | "address" | "questions" | "contact" | "done">("pitch");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [tcpa, setTcpa] = useState(false);
  const [error, setError] = useState("");
  const pitch = cmaPitch();
  if (view === "sample") {
    return (
      <div data-testid="cma-sample">
        <h2>See a sample report</h2>
        <p className="lede">A redacted sample will show here as page images or a PDF.</p>
        {CMA_SAMPLE_PAGES.length === 0 && !CMA_SAMPLE_PDF ? (
          <div className="card" data-testid="cma-sample-placeholder">Sample report coming soon</div>
        ) : null}
        {CMA_SAMPLE_PAGES.map((page) => (
          <img key={page} src={page} alt="Sample report page" />
        ))}
        {CMA_SAMPLE_PDF ? <a href={CMA_SAMPLE_PDF}>Open the sample PDF</a> : null}
        <button className="btn secondary" type="button" onClick={() => setView("pitch")}>Back to the offer</button>
      </div>
    );
  }
  if (view === "done") {
    return (
      <div data-testid="market_analysis-done">
        <h2>Request received</h2>
        <p className="lede">{pitch}</p>
        <ShareWithFriend code={shareCode} onShare={onShare} />
        <p className="lede">{BROKER_DISCLOSURE}</p>
      </div>
    );
  }
  return (
    <div data-testid="market_analysis-form">
      <h2>Free market analysis report</h2>
      <p className="lede" data-testid="cma-pitch">{pitch}</p>
      {view === "pitch" ? (
        <div className="stack">
          <button className="btn secondary" type="button" data-testid="see-sample" onClick={() => setView("sample")}>See a sample report</button>
          <button className="btn" type="button" data-testid="flow-next" onClick={() => setView("address")}>Continue</button>
        </div>
      ) : null}
      {view === "address" ? (
        <div className="stack">
          <label>Home address<input data-testid="field-address" /></label>
          <button className="btn" type="button" data-testid="flow-next" onClick={() => setView("questions")}>Continue</button>
        </div>
      ) : null}
      {view === "questions" ? (
        <div className="stack">
          <label>What do you want from the report?<input data-testid="field-goals" /></label>
          <label>Timeline<input data-testid="field-timeline" /></label>
          <button className="btn" type="button" data-testid="flow-next" onClick={() => setView("contact")}>Continue</button>
        </div>
      ) : null}
      {view === "contact" ? (
        <form
          className="stack"
          onSubmit={(event) => {
            event.preventDefault();
            if (!tcpa) {
              setError("Consent is required.");
              return;
            }
            void onSubmit("market_analysis", name, phone).then((failure) => {
              if (failure) setError(failure);
              else setView("done");
            });
          }}
        >
          <label>Name<input data-testid="lead-name" value={name} onChange={(event) => setName(event.target.value)} /></label>
          <label>Phone<input data-testid="lead-phone" value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" /></label>
          <Consent checked={tcpa} onChange={setTcpa} />
          {error ? <p className="error">{error}</p> : null}
          <button className="btn" type="submit" data-testid="flow-send">Send request</button>
        </form>
      ) : null}
      <p className="lede">{BROKER_DISCLOSURE}</p>
    </div>
  );
}

function MarketUpdates({
  partnerCode,
  shareCode,
  onShare,
  onSubmit,
}: {
  partnerCode: string | null;
  shareCode: string | null;
  onShare: () => void;
  onSubmit: (kind: ConsumerRequestKind, name: string, phone: string, note?: string) => Promise<string | null>;
}) {
  const [area, setArea] = useState<(typeof MARKET_AREAS)[number] | null>(null);
  const [done, setDone] = useState(false);
  const update = SAMPLE_MARKET_UPDATES.find((item) => item.area === area) || null;
  if (done && area) {
    return (
      <div data-testid="market_alert-done">
        <h2>Request received</h2>
        <p className="lede">We'll send {area} updates when a real summary is posted.</p>
        <ShareWithFriend code={shareCode} onShare={onShare} />
        <p className="lede">{BROKER_DISCLOSURE}</p>
      </div>
    );
  }
  return (
    <div data-testid="market-updates">
      <h2>Market update</h2>
      <p className="lede">Each note shows its date and source. Sample rows are not market data.</p>
      <div className="stack">
        {MARKET_AREAS.map((name) => (
          <button key={name} className={area === name ? "role selected" : "role"} type="button" data-testid={`area-${name}`} onClick={() => setArea(name)}>{name}</button>
        ))}
      </div>
      {update ? (
        <div className="card" data-testid="market-update-card">
          <p className="kicker">Sample</p>
          <strong>{update.area}</strong>
          <p className="lede">{update.publishedOn} · {update.source}</p>
          <p className="lede">{update.summary}</p>
          <Stepper
            testId="market_alert"
            title={`Updates for ${update.area}`}
            promise={partnerCode ? `This request stays with partner code ${partnerCode}.` : "A local agent can follow up when a real update is posted."}
            kind="market_alert"
            steps={[]}
            shareCode={shareCode}
            onShare={onShare}
            onSubmit={async (kind, name, phone) => {
              const failure = await onSubmit(kind, name, phone, update.area);
              if (!failure) setDone(true);
              return failure;
            }}
          />
        </div>
      ) : null}
    </div>
  );
}
