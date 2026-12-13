import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import QRCode from "qrcode";
import { BROKER_DISCLOSURE, CALIFORNIA_LINE, FINANCING_EARLY_LIST, FINANCING_TALK_LINE, MORTGAGE_LATER_LINE, TCPA_DISCLOSURE, VA_LINE } from "@/lib/compliance";
import { HOME_VALUE_GETS, HOME_VALUE_PITCH, HOME_VALUE_TITLE } from "@/lib/education/cma";
import { PROGRAMS_LAST_CHECKED, programsYouMayQualifyFor, type ProgramAnswers } from "@/lib/education/programs";
import { CREDIT_BUCKETS, READINESS_LABEL, READINESS_PROMISE } from "@/lib/education/readiness";
import { MARKET_AREAS, SAMPLE_MARKET_UPDATES } from "@/lib/market/updates";
import { buildPartnerShareUrl } from "../../lib/referrals/model";
import type { ConsumerRequestKind } from "../../lib/referrals/demoStore";
import { trackContactAction } from "@/lib/contactTracking";
import { SMS_DRAFTS, smsHref } from "@/lib/smsLink";
import { educationQuizStillShown, fitsFor, FIT_FOLLOW_UP, type LoanPath } from "@/lib/education/eligibility";
import { BROKERED_BY_LINE, LEADER_FOUNDER_LINE, LEADER_PARAGRAPHS, LEADER_TEAM_LINE, MLO_NMLS, NATIONWIDE_EDUCATION_LINE, REALTY_HOME_LINE, leaderFooter, leaderMortgageLine, leaderTitleLines, mloActiveForBuild } from "@/lib/people/leader";
import {
  AGENT_SHARE_MESSAGE,
  TEAM_AGENTS,
  agentById,
  agentShareUrl,
  contactFor,
  orderWithFeatured,
  resolveShareLink,
  teamPasscodeMatches,
  type TeamAgentConfig,
} from "@/lib/people/team";
import { copyText, shareNative } from "./native";
import { clearNfcShareUrl, nfcShareEnabled, setNfcShareUrl } from "./nfcShare";
import { HERO_ROLES, HERO_SAVINGS_BODY, HERO_SAVINGS_FINE, HERO_SAVINGS_TITLE, HERO_SIDES } from "@/lib/people/heroSavings";
import type { ConceptId } from "./theme";
import { publicAsset } from "./publicAsset";

const APP_DEMO = import.meta.env.VITE_DEMO !== "false";
const SHOW_MLO = mloActiveForBuild(APP_DEMO);

/** Golden sunset street, framed so the houses sit above the search card. */
export const HOME_HERO = "d3";
const HOME_HERO_SRC = publicAsset("/photos/hero-d3.jpg");

const HERO_BY_CONCEPT: Record<ConceptId, string> = {
  search: HOME_HERO_SRC,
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
  | "qualify"
  | "incentives"
  | "hero_savings"
  | "financing";

export const MAIN_TABS: ConsumerRoute[] = ["home", "explore", "tools", "share", "who", "me"];

const JOBS: { route: ConsumerRoute; title: string; detail: string; photo: string }[] = [
  { route: "worth", title: HOME_VALUE_TITLE, detail: HOME_VALUE_PITCH, photo: publicAsset("/photos/hero-spanish.jpg") },
  { route: "ready", title: "Get ready to buy", detail: READINESS_LABEL, photo: publicAsset("/photos/keys.jpg") },
  { route: "homes", title: "Send me homes for sale in my area", detail: "Tell us the area and what you want to see.", photo: publicAsset("/photos/hero-hills.jpg") },
  { route: "programs", title: "Find programs you may qualify for", detail: "A few questions and links to official pages.", photo: publicAsset("/photos/hero-street.jpg") },
  { route: "updates", title: "Market update", detail: "Area notes. Sample until a real update is posted.", photo: publicAsset("/photos/fallbrook.jpg") },
  { route: "question", title: "Ask a question", detail: "Text, call, or send a note.", photo: publicAsset("/photos/plans.jpg") },
  { route: "team", title: "Meet the team", detail: `HomeFront Realty Group. ${BROKERED_BY_LINE}.`, photo: publicAsset("/photos/vista.jpg") },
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

function kienanLicense(active: boolean): string {
  const lines = ["DRE #02044387", "CSLB #1105949"];
  if (active) lines.push(`NMLS #${MLO_NMLS}`);
  return lines.join("\n");
}

type RosterMember = {
  id: string;
  name: string;
  title: string;
  note?: string;
  photo?: string;
  portrait?: string;
  initials?: string;
  license: (active: boolean) => string;
};

const LOCAL_TEAM: RosterMember[] = [
  {
    id: "kienan",
    name: "Kienan Wubs",
    title: "Team Lead",
    photo: publicAsset("/photos/team-kienan.jpg"),
    license: kienanLicense,
  },
  {
    id: "leo",
    name: "Leo Corda",
    title: "Real Estate Agent",
    note: "Focused on Fallbrook, Bonsall, and surrounding areas. Leo helps clients buy and sell with clarity, careful preparation, and a calm, thoughtful approach.",
    photo: publicAsset("/photos/team-leo.jpg"),
    portrait: publicAsset("/photos/team-leo-full.jpg"),
    license: () => "DRE #02243229",
  },
  {
    id: "levi",
    name: "Levi Cueto",
    title: "Real Estate Agent",
    note: "Calm, patient, and down-to-earth, Levi gives honest, straightforward guidance whether you're buying, selling, moving, or investing.",
    photo: publicAsset("/photos/team-levi.jpg"),
    portrait: publicAsset("/photos/team-levi-full.jpg"),
    license: () => "DRE #02281985",
  },
  {
    id: "michael",
    name: "Michael Mariande",
    title: "Real Estate Agent",
    note: "A Navy veteran with an MBA, Michael is proud to help buyers and sellers across North San Diego County. He brings clear thinking and a steady, thoughtful approach to every step of the process.",
    photo: publicAsset("/photos/team-michael.jpg"),
    portrait: publicAsset("/photos/team-michael-full.jpg"),
    license: () => "DRE #02447998",
  },
];

const BROKERAGE_LICENSE = "DRE #02160224";

type TeamSessionValue = {
  featured: TeamAgentConfig | null;
  teamSelf: TeamAgentConfig | null;
  unlockTeam: (id: string) => void;
  leaveTeam: () => void;
  shareAgent: (agent: TeamAgentConfig) => void;
};

const TeamSessionContext = createContext<TeamSessionValue>({
  featured: null,
  teamSelf: null,
  unlockTeam: () => undefined,
  leaveTeam: () => undefined,
  shareAgent: () => undefined,
});

function useTeamSession(): TeamSessionValue {
  return useContext(TeamSessionContext);
}

function useScrollScreen(token: unknown) {
  useEffect(() => {
    const node = document.querySelector(".screen");
    if (node instanceof HTMLElement) node.scrollTop = 0;
  }, [token]);
}

const VALUE_OFFER_KEY = "hf_value_offer_at";
const VALUE_OFFER_GAP = 7 * 24 * 60 * 60 * 1000;

function valueOfferCooling(): boolean {
  try {
    const raw = localStorage.getItem(VALUE_OFFER_KEY);
    if (!raw) return false;
    return Date.now() - Number(raw) < VALUE_OFFER_GAP;
  } catch {
    return false;
  }
}

function rememberValueOffer() {
  try {
    localStorage.setItem(VALUE_OFFER_KEY, String(Date.now()));
  } catch {
    // The sheet still closes for this visit.
  }
}

export function ConsumerScreens({
  concept,
  screen,
  partnerCode,
  shareCode,
  featuredAgentId,
  teamSelfId,
  onTeamUnlock,
  onTeamLeave,
  onShareAgent,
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
  featuredAgentId: string | null;
  teamSelfId: string | null;
  onTeamUnlock: (id: string) => void;
  onTeamLeave: () => void;
  onShareAgent: (agent: TeamAgentConfig) => void;
  onNavigate: (route: ConsumerRoute) => void;
  onPartnerCode: () => void;
  onBecomePartner: () => void;
  onPartnerHome: (() => void) | null;
  onSubmit: (kind: ConsumerRequestKind, name: string, phone: string, note?: string, email?: string) => Promise<string | null>;
}) {
  const [draftAddress, setDraftAddress] = useState("");
  const [flowBusy, setFlowBusy] = useState(false);
  const [offerOn, setOfferOn] = useState(false);
  const [offerGone, setOfferGone] = useState(valueOfferCooling);
  const openShare = () => onNavigate("share");
  useScrollScreen(screen);
  const safeTab = (MAIN_TABS as readonly string[]).includes(screen);
  useEffect(() => {
    if (offerGone || offerOn || !safeTab || flowBusy) return;
    const timer = window.setTimeout(() => setOfferOn(true), 5000);
    return () => window.clearTimeout(timer);
  }, [safeTab, flowBusy, offerGone, offerOn]);
  const showOffer = offerOn && !offerGone && safeTab && !flowBusy;
  function dismissOffer(openReport: boolean) {
    rememberValueOffer();
    setOfferGone(true);
    setOfferOn(false);
    if (openReport) onNavigate("worth");
  }
  const session: TeamSessionValue = {
    featured: agentById(featuredAgentId),
    teamSelf: agentById(teamSelfId),
    unlockTeam: onTeamUnlock,
    leaveTeam: onTeamLeave,
    shareAgent: onShareAgent,
  };
  if (screen === "home" || screen === "explore" || screen === "tools" || screen === "share" || screen === "who" || screen === "me") {
    return (
      <TeamSessionContext.Provider value={session}>
      <Hub
        concept={concept}
        screen={screen}
        partnerCode={partnerCode}
        shareCode={shareCode}
        onShare={openShare}
        onNavigate={onNavigate}
        onPartnerCode={onPartnerCode}
        onBecomePartner={onBecomePartner}
        onPartnerHome={onPartnerHome}
        draftAddress={draftAddress}
        onDraftAddress={setDraftAddress}
        onSubmit={onSubmit}
        onBusy={setFlowBusy}
      />
      {showOffer ? <HomeValueOffer onGet={() => dismissOffer(true)} onLater={() => dismissOffer(false)} /> : null}
      </TeamSessionContext.Provider>
    );
  }

  return (
    <TeamSessionContext.Provider value={session}>
    <div>
      <button className="btn secondary" type="button" data-testid="back-home" onClick={() => onNavigate("home")}>Back</button>
      {screen === "worth" || screen === "analysis" ? (
        <HomeValueFlow
          initialAddress={draftAddress}
          shareCode={shareCode}
          onShare={openShare}
          onSubmit={onSubmit}
        />
      ) : null}
      {screen === "updates" ? <MarketUpdates partnerCode={partnerCode} shareCode={shareCode} onShare={openShare} onSubmit={onSubmit} /> : null}
      {screen === "ready" ? <ReadyToBuy partnerCode={partnerCode} shareCode={shareCode} onShare={openShare} onSubmit={onSubmit} /> : null}
      {screen === "programs" ? <Programs partnerCode={partnerCode} shareCode={shareCode} onShare={openShare} onSubmit={onSubmit} /> : null}
      {screen === "homes" ? (
        <Stepper
          testId="homes_for_sale"
          title="Homes for sale in my area"
          promise="A local agent will send homes that fit what you describe. This is not a live listing feed."
          kind="homes_for_sale"
          steps={[
            { title: "Area", fields: [{ name: "area", label: "City or neighborhood" }] },
            { title: "What to send", fields: [{ name: "range", label: "What are you looking for?" }, { name: "beds", label: "Bedrooms" }] },
          ]}
          shareCode={shareCode}
          onShare={openShare}
          onSubmit={onSubmit}
        />
      ) : null}
      {screen === "question" ? <Question shareCode={shareCode} onShare={openShare} onSubmit={onSubmit} /> : null}
      {screen === "team" ? <Team /> : null}
      {screen === "qualify" ? (
        <QualifyFlow shareCode={shareCode} onShare={openShare} onSubmit={onSubmit} mloActive={SHOW_MLO} />
      ) : null}
      {screen === "financing" ? (
        <FinancingFlow shareCode={shareCode} onShare={openShare} onSubmit={onSubmit} onNavigate={onNavigate} mloActive={SHOW_MLO} />
      ) : null}
      {screen === "incentives" ? <IncentivesScreen onContinue={() => {
        try { sessionStorage.setItem("hf_lead_intent", "incentives"); } catch { /* quiz still opens */ }
        onNavigate("qualify");
      }} /> : null}
      {screen === "hero_savings" ? <HeroSavingsScreen onSubmit={onSubmit} /> : null}
    </div>
    </TeamSessionContext.Provider>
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
  onBusy,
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
  onBusy: (busy: boolean) => void;
}) {
  if (screen === "explore") {
    return (
      <div data-testid="explore-tab">
        <h1>Recently sold by our team</h1>
        <p className="lede">Homes our team has sold will show here.</p>
        <div className="card" data-testid="sold-placeholder">Nothing is listed yet.</div>
      </div>
    );
  }
  if (screen === "tools") {
    return (
      <div data-testid="tools-tab">
        <h1>Tools</h1>
        <p className="lede">Each one is a short request. A local agent follows up.</p>
        <IncentivesCard onOpen={() => onNavigate("incentives")} />
        <HeroSavingsCard onOpen={() => onNavigate("hero_savings")} />
        <div className="job-grid">
          {JOBS.map((job) => (
            <JobCard key={job.route} job={job} onOpen={() => onNavigate(job.route)} />
          ))}
        </div>
      </div>
    );
  }
  if (screen === "share") {
    return <ShareScreen shareCode={shareCode} />;
  }
  if (screen === "who") {
    return <WhoWeAre />;
  }
  if (screen === "me") {
    return (
      <div data-testid="profile-tab">
        <h1>Profile</h1>
        <p className="lede" data-testid="nationwide-line">{NATIONWIDE_EDUCATION_LINE}</p>
        <Team />
        <TeamModeEntry />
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
      onBusy={onBusy}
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
      <img
        className="broker-mark"
        src={publicAsset("/photos/stemmerman-realty.png")}
        alt="Stemmerman Realty Group – Building Wealth Through Real Estate"
      />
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
  onBusy,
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
  onBusy: (busy: boolean) => void;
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
          <p className="kicker">{HOME_VALUE_TITLE}</p>
          <h1>{HOME_VALUE_TITLE}</h1>
          <label>
            Property address
            <input data-testid="home-address" value={address} onChange={(event) => onAddress(event.target.value)} placeholder="Street, city" />
          </label>
          <button className="btn" type="submit" data-testid="home-primary" style={{ marginTop: 10 }}>{HOME_VALUE_TITLE}</button>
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
          <button type="button" data-testid="tile-worth" onClick={() => startWorth(address, onAddress, onNavigate)}>{HOME_VALUE_TITLE}</button>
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
          <button className="text-row" type="button" data-testid="tile-worth" onClick={() => onNavigate("worth")}>{HOME_VALUE_TITLE}</button>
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
          <button className="btn" type="button" data-testid="home-primary" onClick={() => onNavigate("worth")}>{HOME_VALUE_TITLE}</button>
        </header>
        <div className="icon-grid" data-testid="home-tools">
          <button type="button" data-testid="tile-worth" onClick={() => onNavigate("worth")}>
            <IconHome />
            {HOME_VALUE_TITLE}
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
            <h1>{HOME_VALUE_TITLE}</h1>
            <p className="lede">{HOME_VALUE_PITCH}</p>
            <button className="btn" type="button" data-testid="home-primary" onClick={() => onNavigate("worth")}>{HOME_VALUE_TITLE}</button>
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
      onBusy={onBusy}
      foot={foot}
    />
  );
}

const BUY_AREAS = ["Fallbrook", "Temecula", "Oceanside", "Carlsbad", "San Marcos"];
const BUY_BEDS = ["1+", "2+", "3+", "4+"];
const BUY_TIMELINES = ["ASAP", "1-3 months", "3-6 months", "Just looking"];

function IconShield() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 3 5 6v6c0 4.2 2.8 7.2 7 9 4.2-1.8 7-4.8 7-9V6l-7-3Z" />
    </svg>
  );
}

function HeroSavingsCard({ onOpen }: { onOpen: () => void }) {
  return (
    <article className="card hero-savings-card" data-testid="hero-savings-card">
      <IconShield />
      <strong>{HERO_SAVINGS_TITLE}</strong>
      <p className="lede">{HERO_SAVINGS_BODY}</p>
      <button className="btn" type="button" data-testid="hero-savings-open" onClick={onOpen}>See if you qualify</button>
      <p className="license-line">{HERO_SAVINGS_FINE}</p>
    </article>
  );
}

function HeroSavingsScreen({
  onSubmit,
}: {
  onSubmit: (kind: ConsumerRequestKind, name: string, phone: string, note?: string, email?: string) => Promise<string | null>;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [place, setPlace] = useState("");
  const [role, setRole] = useState("");
  const [side, setSide] = useState("");
  const [tcpa, setTcpa] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  if (done) {
    return (
      <div data-testid="hero-savings-done">
        <h1>Request received</h1>
        <p className="lede">A local agent will follow up about this California offer.</p>
        <p className="license-line">{HERO_SAVINGS_FINE}</p>
        <p className="lede">{BROKER_DISCLOSURE}</p>
      </div>
    );
  }
  return (
    <form
      className="stack"
      data-testid="hero-savings-form"
      onSubmit={(event) => {
        event.preventDefault();
        if (name.trim().length < 2) {
          setError("Enter your name.");
          return;
        }
        if (phone.replace(/\D/g, "").length < 10) {
          setError("Enter a phone number.");
          return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
          setError("Enter a valid email.");
          return;
        }
        if (place.trim().length < 2) {
          setError("Enter a home address or city.");
          return;
        }
        if (!role || !side) {
          setError("Choose who you are and whether you are buying or selling.");
          return;
        }
        if (!tcpa) {
          setError("Consent is required.");
          return;
        }
        const roleLabel = HERO_ROLES.find((item) => item.id === role)?.label || role;
        const sideLabel = HERO_SIDES.find((item) => item.id === side)?.label || side;
        const note = `${roleLabel} · ${sideLabel} · ${place.trim()}`;
        void onSubmit("hero_savings", name.trim(), phone, note, email.trim()).then((failure) => {
          if (failure) setError(failure);
          else setDone(true);
        });
      }}
    >
      <h1>{HERO_SAVINGS_TITLE}</h1>
      <p className="lede">{HERO_SAVINGS_BODY}</p>
      <label>Name<input data-testid="lead-name" value={name} onChange={(event) => setName(event.target.value)} /></label>
      <label>Phone<input data-testid="lead-phone" value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" /></label>
      <label>Email<input data-testid="lead-email" value={email} onChange={(event) => setEmail(event.target.value)} inputMode="email" /></label>
      <label>Home address or desired city<input data-testid="field-place" value={place} onChange={(event) => setPlace(event.target.value)} /></label>
      <p className="kicker">I am a</p>
      {HERO_ROLES.map((item) => (
        <button key={item.id} type="button" className={role === item.id ? "role selected" : "role"} data-testid={`hero-role-${item.id}`} onClick={() => setRole(item.id)}>{item.label}</button>
      ))}
      <p className="kicker">I am</p>
      {HERO_SIDES.map((item) => (
        <button key={item.id} type="button" className={side === item.id ? "role selected" : "role"} data-testid={`hero-side-${item.id}`} onClick={() => setSide(item.id)}>{item.label}</button>
      ))}
      <Consent checked={tcpa} onChange={setTcpa} />
      {error ? <p className="error">{error}</p> : null}
      <button className="btn" type="submit" data-testid="hero-savings-send">See if you qualify</button>
      <p className="license-line">{HERO_SAVINGS_FINE}</p>
      <p className="lede">{BROKER_DISCLOSURE}</p>
    </form>
  );
}

function IncentivesCard({ onOpen }: { onOpen: () => void }) {
  return (
    <article className="card incentives-card" data-testid="incentives-card">
      <strong>First-time buyer incentives</strong>
      <p className="lede">See incentives you may qualify for</p>
      <button className="btn" type="button" data-testid="incentives-open" onClick={onOpen}>See incentives</button>
    </article>
  );
}

function IncentivesScreen({ onContinue }: { onContinue: () => void }) {
  return (
    <div data-testid="incentives-screen">
      <h1>First-time buyer incentives</h1>
      <p className="lede">See incentives you may qualify for</p>
      <div className="stack">
        <div className="card"><strong>CalHFA programs</strong></div>
        <div className="card"><strong>County and city down payment assistance programs, including San Diego County DAP</strong></div>
        <div className="card"><strong>Golden State Finance Authority programs</strong></div>
        <div className="card"><strong>{VA_LINE}</strong></div>
      </div>
      <p className="lede">Eligibility varies by program. We'll check which ones fit you.</p>
      <p className="lede">{MORTGAGE_LATER_LINE}</p>
      <button className="btn" type="button" data-testid="incentives-continue" onClick={onContinue}>Continue</button>
      <p className="lede">{BROKER_DISCLOSURE}</p>
    </div>
  );
}

function ShareBody({ link }: { link: { url: string; message: string } }) {
  const [qr, setQr] = useState("");
  const [copied, setCopied] = useState(false);
  const [nfcOn, setNfcOn] = useState(false);
  useEffect(() => {
    let cancel = false;
    let lock: WakeLockSentinel | undefined;
    void QRCode.toDataURL(link.url, {
      width: 720,
      margin: 2,
      errorCorrectionLevel: "M",
      color: { dark: "#0b1220", light: "#ffffff" },
    }).then((data) => {
      if (!cancel) setQr(data);
    });
    void nfcShareEnabled().then((enabled) => {
      if (cancel || !enabled) return;
      setNfcOn(true);
      void setNfcShareUrl(link.url);
    });
    void navigator.wakeLock?.request("screen").then((sent) => {
      if (cancel) void sent.release();
      else lock = sent;
    }).catch(() => undefined);
    return () => {
      cancel = true;
      void lock?.release();
      void clearNfcShareUrl();
    };
  }, [link.url]);
  return (
    <div data-testid="share-body">
      {qr ? <img className="share-qr" src={qr} alt="" /> : <p className="lede">Preparing the code</p>}
      <p className="lede" data-testid="share-caption">Scan to get the HomeFront app</p>
      {nfcOn ? (
        <div data-testid="tap-share">
          <strong>Tap phones to share</strong>
          <p className="lede">Hold the other phone to the back of this one.</p>
        </div>
      ) : null}
      <p className="lede" data-testid="share-url">{link.url}</p>
      <button
        className="btn"
        type="button"
        data-testid="share-send"
        onClick={() => {
          void shareNative(link.url, link.message);
        }}
      >
        Send link
      </button>
      <button
        className="btn secondary"
        type="button"
        data-testid="share-copy"
        onClick={() => {
          void copyText(link.url).then(() => setCopied(true));
        }}
      >
        {copied ? "Link copied" : "Copy link"}
      </button>
    </div>
  );
}

function ShareScreen({ shareCode }: { shareCode: string | null }) {
  const { teamSelf } = useTeamSession();
  const link = resolveShareLink({ teamSelfId: teamSelf?.id, shareCode });
  return (
    <div data-testid="share-tab">
      <h1>Share</h1>
      <p className="lede">Your personal link. People who open it stay connected to you.</p>
      <ShareBody link={link} />
    </div>
  );
}

function ShareQrSheet({ link, onClose }: { link: { url: string; message: string }; onClose: () => void }) {
  return (
    <div className="share-sheet" data-testid="share-sheet" role="dialog" aria-label="Share">
      <button className="btn secondary" type="button" onClick={onClose}>Close</button>
      <h1>Share</h1>
      <ShareBody link={link} />
    </div>
  );
}

const FINANCING_GOALS = [
  { id: "buy", label: "Buy a home" },
  { id: "refinance", label: "Refinance" },
  { id: "cash_out", label: "Cash out" },
  { id: "va", label: "VA loan" },
  { id: "unsure", label: "Not sure" },
] as const;

const FINANCING_TIMELINES = ["Right away", "A few months", "This year", "Not sure"];
const FINANCING_CREDIT = ["Excellent", "Good", "Fair", "Rebuilding", "Not sure"];

function financingCopy(active: boolean): string {
  return active ? FINANCING_TALK_LINE : FINANCING_EARLY_LIST;
}

function FinancingFlow({
  shareCode,
  onShare,
  onSubmit,
  onNavigate,
  mloActive,
}: {
  shareCode: string | null;
  onShare: () => void;
  onSubmit: (kind: ConsumerRequestKind, name: string, phone: string, note?: string, email?: string) => Promise<string | null>;
  onNavigate: (route: ConsumerRoute) => void;
  mloActive: boolean;
}) {
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState("");
  const [timeline, setTimeline] = useState("");
  const [firstHome, setFirstHome] = useState<boolean | null>(null);
  const [veteran, setVeteran] = useState<boolean | null>(null);
  const [credit, setCredit] = useState("");
  const [place, setPlace] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [tcpa, setTcpa] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  useScrollScreen(`${step}-${done}`);
  const goalLabel = FINANCING_GOALS.find((item) => item.id === goal)?.label || "";
  const placeLabel = goal === "refinance" || goal === "cash_out" ? "Home address" : "City or neighborhood";
  if (done) {
    return (
      <div data-testid="financing-done">
        <h2>You're on the list</h2>
        <p className="lede" data-testid="financing-thanks">{financingCopy(mloActive)}</p>
        <div className="stack">
          <button className="btn" type="button" data-testid="financing-homes" onClick={() => onNavigate("homes")}>Search homes</button>
          <button className="btn secondary" type="button" data-testid="financing-worth" onClick={() => onNavigate("worth")}>{HOME_VALUE_TITLE}</button>
        </div>
        <ShareWithFriend code={shareCode} onShare={onShare} />
        <p className="lede">{BROKER_DISCLOSURE}</p>
      </div>
    );
  }
  return (
    <div data-testid="financing-form">
      <div className="steps">{[0, 1, 2, 3, 4, 5, 6].map((index) => <span key={index} className={index <= step ? "on" : ""} />)}</div>
      <p className="kicker">Financing</p>
      <h2>{financingCopy(mloActive)}</h2>
      <p className="lede">A few questions so we know how to help.</p>
      {step === 0 ? (
        <div className="stack" data-testid="financing-goal">
          {FINANCING_GOALS.map((item) => (
            <button key={item.id} type="button" className={goal === item.id ? "role selected" : "role"} data-testid={`financing-goal-${item.id}`} onClick={() => setGoal(item.id)}>{item.label}</button>
          ))}
          {goal === "va" ? <p className="lede" data-testid="financing-va">{VA_LINE}</p> : null}
          {error ? <p className="error">{error}</p> : null}
          <button className="btn" type="button" data-testid="flow-next" onClick={() => {
            if (!goal) {
              setError("Choose one.");
              return;
            }
            setError("");
            setStep(1);
          }}>Continue</button>
        </div>
      ) : null}
      {step === 1 ? (
        <div className="stack" data-testid="financing-timeline">
          <p className="kicker">Timeline</p>
          {FINANCING_TIMELINES.map((item) => (
            <button key={item} type="button" className={timeline === item ? "role selected" : "role"} onClick={() => setTimeline(item)}>{item}</button>
          ))}
          {error ? <p className="error">{error}</p> : null}
          <button className="btn" type="button" data-testid="flow-next" onClick={() => {
            if (!timeline) {
              setError("Choose a timeline.");
              return;
            }
            setError("");
            setStep(2);
          }}>Continue</button>
        </div>
      ) : null}
      {step === 2 ? (
        <div className="stack" data-testid="financing-first">
          <p className="kicker">Would this be your first home?</p>
          <button type="button" className={firstHome === true ? "role selected" : "role"} data-testid="financing-first-yes" onClick={() => setFirstHome(true)}>Yes</button>
          <button type="button" className={firstHome === false ? "role selected" : "role"} data-testid="financing-first-no" onClick={() => setFirstHome(false)}>No</button>
          {error ? <p className="error">{error}</p> : null}
          <button className="btn" type="button" data-testid="flow-next" onClick={() => {
            if (firstHome === null) {
              setError("Choose yes or no.");
              return;
            }
            setError("");
            setStep(3);
          }}>Continue</button>
        </div>
      ) : null}
      {step === 3 ? (
        <div className="stack" data-testid="financing-veteran">
          <p className="kicker">Are you a veteran or first responder?</p>
          <button type="button" className={veteran === true ? "role selected" : "role"} data-testid="financing-veteran-yes" onClick={() => setVeteran(true)}>Yes</button>
          <button type="button" className={veteran === false ? "role selected" : "role"} data-testid="financing-veteran-no" onClick={() => setVeteran(false)}>No</button>
          {error ? <p className="error">{error}</p> : null}
          <button className="btn" type="button" data-testid="flow-next" onClick={() => {
            if (veteran === null) {
              setError("Choose yes or no.");
              return;
            }
            setError("");
            setStep(4);
          }}>Continue</button>
        </div>
      ) : null}
      {step === 4 ? (
        <div className="stack" data-testid="financing-credit">
          <p className="kicker">How would you describe your credit?</p>
          {FINANCING_CREDIT.map((item) => (
            <button key={item} type="button" className={credit === item ? "role selected" : "role"} onClick={() => setCredit(item)}>{item}</button>
          ))}
          {error ? <p className="error">{error}</p> : null}
          <button className="btn" type="button" data-testid="flow-next" onClick={() => {
            if (!credit) {
              setError("Choose one.");
              return;
            }
            setError("");
            setStep(5);
          }}>Continue</button>
        </div>
      ) : null}
      {step === 5 ? (
        <div className="stack" data-testid="financing-place">
          <label>
            {placeLabel}
            <input data-testid="field-place" value={place} onChange={(event) => setPlace(event.target.value)} />
          </label>
          {error ? <p className="error">{error}</p> : null}
          <button className="btn" type="button" data-testid="flow-next" onClick={() => {
            if (!place.trim()) {
              setError("Enter a city or address.");
              return;
            }
            setError("");
            setStep(6);
          }}>Continue</button>
        </div>
      ) : null}
      {step === 6 ? (
        <form
          className="stack"
          data-testid="financing-contact"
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
              `Goal: ${goalLabel}`,
              `Timeline: ${timeline}`,
              `First-time buyer: ${firstHome ? "Yes" : "No"}`,
              `Veteran or first responder: ${veteran ? "Yes" : "No"}`,
              `Credit: ${credit}`,
              `${placeLabel}: ${place.trim()}`,
            ].join(" · ");
            void onSubmit("financing", name, phone, note, email.trim()).then((failure) => {
              if (failure) setError(failure);
              else setDone(true);
            });
          }}
        >
          <label>Name<input data-testid="lead-name" value={name} onChange={(event) => setName(event.target.value)} /></label>
          <label>Phone<input data-testid="lead-phone" value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" /></label>
          <label>Email<input data-testid="lead-email" value={email} onChange={(event) => setEmail(event.target.value)} inputMode="email" /></label>
          <Consent checked={tcpa} onChange={setTcpa} />
          {error ? <p className="error">{error}</p> : null}
          <button className="btn" type="submit" data-testid="flow-send">Get on the list</button>
        </form>
      ) : null}
      <p className="lede">{BROKER_DISCLOSURE}</p>
    </div>
  );
}

function SearchHome({
  address,
  onAddress,
  shareCode,
  onShare,
  onNavigate,
  onSubmit,
  onBusy,
  foot,
}: {
  address: string;
  onAddress: (value: string) => void;
  shareCode: string | null;
  onShare: () => void;
  onNavigate: (route: ConsumerRoute) => void;
  onSubmit: (kind: ConsumerRequestKind, name: string, phone: string, note?: string, email?: string) => Promise<string | null>;
  onBusy: (busy: boolean) => void;
  foot: ReactNode;
}) {
  const [tab, setTab] = useState<"buy" | "sell" | "financing">("buy");
  const [buyStep, setBuyStep] = useState<"search" | "contact" | "done">("search");
  const [area, setArea] = useState("");
  const [beds, setBeds] = useState("");
  const [timeline, setTimeline] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [tcpa, setTcpa] = useState(false);
  const [error, setError] = useState("");
  const [shareOpen, setShareOpen] = useState(false);
  const { teamSelf } = useTeamSession();
  const headline = "Find your next home";
  useEffect(() => {
    onBusy(shareOpen || buyStep !== "search" || tab === "sell");
    return () => onBusy(false);
  }, [shareOpen, buyStep, tab, onBusy]);
  return (
    <div data-testid="consumer-home">
      <section className="search-hero layout-fullbleed">
        <img className="hero-photo" data-testid="home-hero" data-hero={HOME_HERO} src={HOME_HERO_SRC} alt="" />
        <div className="hero-overlay">
        <img className="hero-badge" src={publicAsset("/badge.png")} alt="HomeFront" />
        <button className="home-share" type="button" data-testid="home-share" onClick={() => setShareOpen(true)}>
          <IconShare />
          Share
        </button>
        <p className="hero-line">{headline}</p>
        <div className="search-panel" data-testid="lead-card">
          <div className="lead-tabs" role="tablist">
            {(["buy", "sell", "financing"] as const).map((id) => (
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
                {id === "buy" ? "Buy" : id === "sell" ? "Sell" : "Financing"}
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
              <label>
                Property address
                <input data-testid="home-address" value={address} onChange={(event) => onAddress(event.target.value)} placeholder="Enter a home address" />
              </label>
              <button className="btn" type="submit" data-testid="sell-primary">{HOME_VALUE_TITLE}</button>
            </form>
          ) : null}
          {tab === "financing" ? (
            <div data-testid="home-financing-tab">
              <p className="lede" data-testid="financing-card-copy">{SHOW_MLO ? FINANCING_TALK_LINE : FINANCING_EARLY_LIST}</p>
              <button className="btn" type="button" data-testid="financing-start" onClick={() => onNavigate("financing")}>Get on the list</button>
            </div>
          ) : null}
        </div>
        </div>
      </section>
      <div className="quick-row" data-testid="quick-actions">
        <button type="button" data-testid="quick-homes" onClick={() => onNavigate("homes")}>
          <IconHome />
          Homes for sale
        </button>
        <button type="button" data-testid="quick-worth" onClick={() => onNavigate("worth")}>
          <IconHome />
          {HOME_VALUE_TITLE}
        </button>
        <button type="button" data-testid="quick-financing" onClick={() => onNavigate("financing")}>
          <IconShield />
          Financing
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
      <HeroSavingsCard onOpen={() => onNavigate("hero_savings")} />
      <div data-testid="home-tools">
        <h2 className="section-title">Start here</h2>
        <div className="h-scroll">
          <IncentivesCard onOpen={() => onNavigate("incentives")} />
          <button className="job-card one-line-title" type="button" data-testid="tile-qualify" onClick={() => onNavigate("qualify")}>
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
      <LocalTeamStrip />
      {foot}
      {shareOpen ? (
        <ShareQrSheet
          link={resolveShareLink({ teamSelfId: teamSelf?.id, shareCode })}
          onClose={() => setShareOpen(false)}
        />
      ) : null}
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
    { id: "explore", label: "Sold" },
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
  askEmail = false,
}: {
  testId: string;
  title: string;
  promise: string;
  kind: ConsumerRequestKind;
  steps: { title: string; fields: { name: string; label: string }[] }[];
  shareCode: string | null;
  onShare: () => void;
  onSubmit: (kind: ConsumerRequestKind, name: string, phone: string, note?: string, email?: string) => Promise<string | null>;
  initialValues?: Record<string, string>;
  askEmail?: boolean;
}) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [tcpa, setTcpa] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [values, setValues] = useState<Record<string, string>>(initialValues || {});
  const last = steps.length;
  useScrollScreen(`${step}-${done}`);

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
            if (askEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
              setError("Enter a valid email.");
              return;
            }
            if (!tcpa) {
              setError("Consent is required.");
              return;
            }
            const note = steps
              .flatMap((item) => item.fields)
              .map((field) => values[field.name]?.trim())
              .filter(Boolean)
              .join(" · ");
            void onSubmit(kind, name, phone, note || undefined, askEmail ? email.trim() : undefined).then((failure) => {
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
          {askEmail ? (
            <label>
              Email
              <input data-testid="lead-email" value={email} onChange={(event) => setEmail(event.target.value)} inputMode="email" />
            </label>
          ) : null}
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
  const [goals, setGoals] = useState("");
  const [timeline, setTimeline] = useState("");
  const [area, setArea] = useState("");
  const [firstTime, setFirstTime] = useState(false);
  const [veteran, setVeteran] = useState(false);
  const [credit, setCredit] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [tcpa, setTcpa] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  useScrollScreen(`${step}-${done}`);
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
          <label>Goals<input data-testid="field-goals" value={goals} onChange={(event) => setGoals(event.target.value)} /></label>
          <label>Timeline<input data-testid="field-timeline" value={timeline} onChange={(event) => setTimeline(event.target.value)} /></label>
          <button className="btn" type="button" data-testid="flow-next" onClick={() => setStep(1)}>Continue</button>
        </div>
      ) : null}
      {step === 1 ? (
        <div className="stack">
          <label>Area<input data-testid="field-area" value={area} onChange={(event) => setArea(event.target.value)} /></label>
          <label className="lede" style={{ display: "flex", gap: 8, textTransform: "none", letterSpacing: 0 }}>
            <input type="checkbox" checked={firstTime} onChange={(event) => setFirstTime(event.target.checked)} /> <span>First-time buyer</span>
          </label>
          <label className="lede" style={{ display: "flex", gap: 8, textTransform: "none", letterSpacing: 0 }}>
            <input type="checkbox" checked={veteran} onChange={(event) => setVeteran(event.target.checked)} /> <span>Military or veteran</span>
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
            const note = [
              goals.trim() ? `Goals: ${goals.trim()}` : "",
              timeline.trim() ? `Timeline: ${timeline.trim()}` : "",
              area.trim() ? `Area: ${area.trim()}` : "",
              firstTime ? "First-time buyer" : "",
              veteran ? "Military or veteran" : "",
              credit ? `Credit: ${credit}` : "",
            ].filter(Boolean).join(" · ");
            void onSubmit("buy_readiness", name, phone, note || undefined).then((failure) => {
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
  useScrollScreen(step);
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
      {step === 2 ? null : <p className="lede">{BROKER_DISCLOSURE}</p>}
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
  onSubmit: (kind: ConsumerRequestKind, name: string, phone: string, note?: string, email?: string) => Promise<string | null>;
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
  const [fromIncentives] = useState(() => {
    try {
      const on = sessionStorage.getItem("hf_lead_intent") === "incentives";
      if (on) sessionStorage.removeItem("hf_lead_intent");
      return on;
    } catch {
      return false;
    }
  });
  const fits = fitsFor({ paths, veteran, age62, primaryResidence, meaningfulEquity });
  useScrollScreen(step);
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
            kind={fromIncentives ? "incentives" : "eligibility"}
            askEmail={fromIncentives}
            steps={fromIncentives
              ? [{ title: "Where", fields: [{ name: "place", label: "Home address or desired city" }] }]
              : [{ title: "Address", fields: [{ name: "address", label: "Property address" }] }]}
            shareCode={shareCode}
            onShare={onShare}
            onSubmit={onSubmit}
          />
        </div>
      ) : null}
      {step === 2 ? null : <p className="lede">{BROKER_DISCLOSURE}</p>}
    </div>
  );
}

function WhoWeAre() {
  const session = useTeamSession();
  const { featured, teamSelf } = session;
  const [kienanShare, setKienanShare] = useState(false);
  const team = orderWithFeatured(LOCAL_TEAM.filter((member) => member.id !== "kienan"), featured?.id);
  const kienan = agentById("kienan");
  return (
    <div data-testid="who-tab">
      <h1>Who we are</h1>
      {featured && featured.id !== "kienan" ? (
        <p className="your-agent" data-testid="your-agent">Your agent, {featured.name}</p>
      ) : null}
      <img className="portrait" data-testid="leader-photo" src={publicAsset("/photos/kienan.jpg")} alt="Kienan Wubs" />
      {featured?.id === "kienan" ? <p className="your-agent" data-testid="your-agent">Your agent</p> : null}
      <h2>Kienan Wubs</h2>
      {leaderTitleLines(SHOW_MLO).map((line) => (
        <span key={line}>
          <p className="broker-line">{line}</p>
          {line === LEADER_FOUNDER_LINE ? <p className="lede" data-testid="nationwide-line">{NATIONWIDE_EDUCATION_LINE}</p> : null}
          {line === LEADER_TEAM_LINE ? <p className="broker-line" data-testid="broker-beside-title">{BROKERED_BY_LINE}</p> : null}
        </span>
      ))}
      {LEADER_PARAGRAPHS.map((paragraph) => (
        <p className="lede" key={paragraph.slice(0, 32)}>{paragraph}</p>
      ))}
      <p className="lede" data-testid="realty-home-line">{REALTY_HOME_LINE}</p>
      <p className="lede">{CALIFORNIA_LINE}</p>
      <p className="lede" data-testid="mortgage-line">{leaderMortgageLine(SHOW_MLO)}</p>
      <p className="license-line" data-testid="kienan-license">{kienanLicense(SHOW_MLO)}</p>
      <AgentContact agentId="kienan" />
      {teamSelf?.id === "kienan" && kienan ? (
        <button className="btn secondary" type="button" data-testid="share-agent-link" onClick={() => setKienanShare(true)}>Share my app link</button>
      ) : null}
      {kienanShare && kienan ? <AgentSharePanel agent={kienan} onClose={() => setKienanShare(false)} /> : null}
      <h2>The team</h2>
      <TeamBrand />
      <div className="stack">
        {team.map((member) => (
          <TeamProfile key={member.id} member={member} />
        ))}
      </div>
      <div className="stack" style={{ marginTop: 16 }}>
        <a className="btn" href={smsHref(SMS_DRAFTS.general)} onClick={() => trackContactAction("sms")}>Text {contactFor(null).display}</a>
        <a className="btn secondary" href={contactFor(null).tel} onClick={() => trackContactAction("call")}>Call {contactFor(null).display}</a>
      </div>
      <p className="fine-print" data-testid="who-footer">{leaderFooter(SHOW_MLO)}</p>
    </div>
  );
}

function TeamFace({ member, fuller = false }: { member: RosterMember; fuller?: boolean }) {
  const src = fuller ? member.portrait ?? member.photo : member.photo;
  if (src) return <img className="team-face" src={src} alt="" />;
  return <div className="initials-avatar" aria-hidden="true">{member.initials}</div>;
}

function LocalTeamStrip() {
  const { featured } = useTeamSession();
  const team = orderWithFeatured(LOCAL_TEAM, featured?.id);
  return (
    <section data-testid="local-team">
      <h2 className="section-title">Meet your local team</h2>
      <TeamBrand />
      <p className="license-line">{BROKERAGE_LICENSE}</p>
      <div className="h-scroll team-scroll">
        {team.map((member) => {
          const contact = contactFor(agentById(member.id));
          const yours = featured?.id === member.id;
          return (
            <article className={yours ? "card team-mini team-featured" : "card team-mini"} key={member.id} data-testid="home-team-card">
              {yours ? <p className="your-agent">Your agent</p> : null}
              <TeamFace member={member} />
              <strong>{member.name}</strong>
              <p className="team-role">{member.title}</p>
              <p className="license-line">{member.license(SHOW_MLO)}</p>
              <p className="license-line" data-testid="agent-phone">{contact.display}</p>
              <a
                className="btn team-text"
                href={smsHref(SMS_DRAFTS.general, "ios", contact.smsPhone)}
                aria-label={`Text ${contact.display}`}
                onClick={() => trackContactAction("sms")}
              >
                Text
              </a>
              <a
                className="btn secondary team-text"
                href={contact.tel}
                aria-label={`Call ${contact.display}`}
                onClick={() => trackContactAction("call")}
              >
                Call
              </a>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function TeamProfile({ member }: { member: RosterMember }) {
  const { featured, teamSelf } = useTeamSession();
  const [shareOpen, setShareOpen] = useState(false);
  const yours = featured?.id === member.id;
  const canShare = teamSelf?.id === member.id;
  const agent = agentById(member.id);
  return (
    <article className={yours ? "card team-profile team-featured" : "card team-profile"} data-testid="team-card">
      <TeamFace member={member} fuller />
      {yours ? <p className="your-agent" data-testid="your-agent-card">Your agent</p> : null}
      <strong>{member.name}</strong>
      <p className="team-role">{member.title}</p>
      {member.note ? <p className="team-note">{member.note}</p> : null}
      <p className="license-line">{member.license(SHOW_MLO)}</p>
      <AgentContact agentId={member.id} />
      {canShare && agent ? (
        <button className="btn secondary team-share" type="button" data-testid="share-agent-link" onClick={() => setShareOpen(true)}>
          Share my app link
        </button>
      ) : null}
      {shareOpen && agent ? <AgentSharePanel agent={agent} onClose={() => setShareOpen(false)} /> : null}
    </article>
  );
}

function AgentContact({ agentId }: { agentId: string }) {
  const contact = contactFor(agentById(agentId));
  return (
    <div className="team-contact" data-testid="agent-contact">
      <p className="license-line" data-testid="agent-phone">{contact.display}</p>
      <a className="btn team-text" href={smsHref(SMS_DRAFTS.general, "ios", contact.smsPhone)} aria-label={`Text ${contact.display}`} onClick={() => trackContactAction("sms")}>Text {contact.display}</a>
      <a className="btn secondary team-text" href={contact.tel} aria-label={`Call ${contact.display}`} onClick={() => trackContactAction("call")}>Call {contact.display}</a>
    </div>
  );
}

function AgentSharePanel({ agent, onClose }: { agent: TeamAgentConfig; onClose: () => void }) {
  const { shareAgent } = useTeamSession();
  const url = agentShareUrl(agent);
  return (
    <div className="agent-share" data-testid="agent-share-panel">
      <p className="kicker">Your app link</p>
      <p className="lede" data-testid="agent-share-message">{AGENT_SHARE_MESSAGE}</p>
      <p className="lede" data-testid="agent-share-url">{url}</p>
      <button className="btn" type="button" data-testid="agent-share-send" onClick={() => shareAgent(agent)}>Share</button>
      <button className="btn secondary" type="button" onClick={onClose}>Close</button>
    </div>
  );
}

function TeamModeEntry() {
  const { teamSelf, unlockTeam, leaveTeam } = useTeamSession();
  const [open, setOpen] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  if (teamSelf) {
    return (
      <div className="card" data-testid="team-mode" style={{ marginTop: 16 }}>
        <p className="kicker">On the team</p>
        <p className="lede">You're on the team as {teamSelf.name}. Your card can share your app link.</p>
        <button className="btn secondary" type="button" onClick={leaveTeam}>Leave team mode</button>
      </div>
    );
  }
  return (
    <div className="stack" style={{ marginTop: 16 }} data-testid="team-mode">
      <button className="btn secondary" type="button" data-testid="team-mode-entry" onClick={() => setOpen(true)}>I'm on the team</button>
      {open ? (
        <div className="card">
          {ready ? (
            <>
              <p className="kicker">Choose your name</p>
              {TEAM_AGENTS.map((agent) => (
                <button key={agent.id} className="btn secondary" type="button" data-testid={`team-pick-${agent.id}`} onClick={() => unlockTeam(agent.id)}>
                  {agent.name}
                </button>
              ))}
            </>
          ) : (
            <>
              <label>
                Team passcode
                <input data-testid="team-passcode" value={passcode} onChange={(event) => setPasscode(event.target.value)} autoCapitalize="characters" />
              </label>
              {error ? <p className="error">{error}</p> : null}
              <button
                className="btn"
                type="button"
                data-testid="team-passcode-continue"
                onClick={() => {
                  if (!teamPasscodeMatches(passcode)) {
                    setError("That passcode was not recognized.");
                    return;
                  }
                  setError("");
                  setReady(true);
                }}
              >
                Continue
              </button>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}

function Team() {
  const { featured } = useTeamSession();
  const team = orderWithFeatured(LOCAL_TEAM, featured?.id);
  return (
    <div data-testid="team-screen">
      <h2>Meet the team</h2>
      <TeamBrand />
      <p className="license-line">{BROKERAGE_LICENSE}</p>
      <div className="stack">
        {team.map((member) => (
          <TeamProfile key={member.id} member={member} />
        ))}
      </div>
      <p className="fine-print">{leaderFooter(SHOW_MLO)}</p>
    </div>
  );
}

function TeamBrand() {
  return (
    <div data-testid="team-brand-block">
      <p className="team-brand">HomeFront Realty Group</p>
      <p className="team-brand">{BROKERED_BY_LINE}</p>
    </div>
  );
}

function HomeValueGets() {
  return (
    <ul className="value-gets" data-testid="value-gets">
      {HOME_VALUE_GETS.map((item) => <li key={item}>{item}</li>)}
    </ul>
  );
}

function HomeValueOffer({ onGet, onLater }: { onGet: () => void; onLater: () => void }) {
  return (
    <div className="offer-layer" data-testid="value-offer" role="dialog" aria-label={HOME_VALUE_TITLE}>
      <div className="offer-sheet">
        <h2>{HOME_VALUE_TITLE}</h2>
        <p className="lede">{HOME_VALUE_PITCH}</p>
        <HomeValueGets />
        <button className="btn" type="button" data-testid="value-offer-get" onClick={onGet}>Get my free report</button>
        <button className="btn secondary" type="button" data-testid="value-offer-later" onClick={onLater}>Not now</button>
      </div>
    </div>
  );
}

function HomeValueFlow({
  initialAddress,
  shareCode,
  onShare,
  onSubmit,
}: {
  initialAddress: string;
  shareCode: string | null;
  onShare: () => void;
  onSubmit: (kind: ConsumerRequestKind, name: string, phone: string, note?: string, email?: string) => Promise<string | null>;
}) {
  const [view, setView] = useState<"intro" | "address" | "contact" | "done">("intro");
  const [address, setAddress] = useState(initialAddress);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [tcpa, setTcpa] = useState(false);
  const [error, setError] = useState("");
  useScrollScreen(view);
  if (view === "done") {
    return (
      <div data-testid="home_value-done">
        <h2>Request received</h2>
        <p className="lede">{HOME_VALUE_PITCH}</p>
        <ShareWithFriend code={shareCode} onShare={onShare} />
        <p className="lede">{BROKER_DISCLOSURE}</p>
      </div>
    );
  }
  return (
    <div data-testid="home_value-form">
      <h2>{HOME_VALUE_TITLE}</h2>
      <p className="lede" data-testid="value-pitch">{HOME_VALUE_PITCH}</p>
      <HomeValueGets />
      {view === "intro" ? (
        <button className="btn" type="button" data-testid="flow-next" onClick={() => setView("address")}>Continue</button>
      ) : null}
      {view === "address" ? (
        <div className="stack" data-testid="value-address">
          <label>
            Property address
            <input data-testid="field-address" value={address} onChange={(event) => setAddress(event.target.value)} />
          </label>
          {error ? <p className="error">{error}</p> : null}
          <button className="btn" type="button" data-testid="flow-next" onClick={() => {
            if (!address.trim()) {
              setError("Enter the property address.");
              return;
            }
            setError("");
            setView("contact");
          }}>Continue</button>
        </div>
      ) : null}
      {view === "contact" ? (
        <form
          className="stack"
          data-testid="value-contact"
          onSubmit={(event) => {
            event.preventDefault();
            if (!tcpa) {
              setError("Consent is required.");
              return;
            }
            void onSubmit("home_value", name, phone, `Address: ${address.trim()}`).then((failure) => {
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
