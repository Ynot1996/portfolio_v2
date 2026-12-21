import type { IconType } from "react-icons";
import type { Category } from "./lib/categories";
import { byRank } from "./lib/order";
import {
  SiPython,
  SiSharp,
  SiJavascript,
  SiTypescript,
  SiReact,
  SiFlask,
  SiDotnet,
  SiFastapi,
  SiDocker,
  SiGooglecloud,
  SiGithubactions,
  SiGit,
  SiPostgresql,
  SiMysql,
  SiPandas,
  SiScikitlearn,
  SiLangchain,
  SiPytest,
} from "react-icons/si";
import { FaAws } from "react-icons/fa";
import { VscAzure } from "react-icons/vsc";
import {
  TbDatabase,
  TbServer,
  TbCode,
  TbApi,
} from "react-icons/tb";

/* -------------------------------- Profile -------------------------------- */

// `id` on the types below is the CMS document id. It is only present when the
// content comes from the CMS, and is what makes it editable on the page.

export interface Profile {
  id?: number;
  name: string;
  shortName: string;
  role: string;
  tagline: string;
  intro: string;
  location: string;
  status: string;
  email: string;
  github: string;
  linkedin: string;
  /** Public CV in /public — web copy without the phone number. */
  cv: string;
}

export const profile: Profile = {
  name: "Tony (Wen-Teng) Kang",
  shortName: "Tony Kang",
  role: "Software Engineer · MSc Computer Science (Distinction)",
  tagline: "Engineering clarity from data.",
  intro:
    "I build full-stack products, AI/ML tools and fintech systems — pairing a finance and economics background with hands-on engineering. MSc Computer Science (Distinction), University of Birmingham. Now looking for graduate and junior software engineering roles in the UK.",
  location: "London, United Kingdom",
  status: "Open to work · Right to work in the UK",
  email: "wen114teng@gmail.com",
  github: "https://github.com/Ynot1996",
  linkedin: "https://www.linkedin.com/in/tony-kang-uk",
  cv: "/Tony-Kang-CV.pdf",
};

export interface Stat {
  label: string;
  value: number;
  suffix?: string;
  prefix?: string;
}

// `stats` is defined after the `projects` array so the project count can be
// derived rather than hand-maintained — see the export below.

/* ------------------------------- Tech Stack ------------------------------ */

export interface Tech {
  /** Row id within its group (CMS content only). */
  id?: string;
  name: string;
  icon?: IconType;
  /** react-icons export name (e.g. "SiPython") — used when content comes from the CMS. */
  iconKey?: string;
  color?: string;
}

export interface TechGroup {
  id?: number;
  category: string;
  items: Tech[];
}

const ACCENT = "#7C3AED";

export const techGroups: TechGroup[] = [
  {
    category: "Languages",
    items: [
      { name: "Python", icon: SiPython, color: "#3776AB" },
      { name: "C#", icon: SiSharp, color: "#9B4F96" },
      { name: "JavaScript", icon: SiJavascript, color: "#F7DF1E" },
      { name: "TypeScript", icon: SiTypescript, color: "#3178C6" },
      { name: "SQL", icon: TbDatabase, color: ACCENT },
      { name: "VBA", icon: TbCode, color: ACCENT },
    ],
  },
  {
    category: "Frameworks & APIs",
    items: [
      { name: "React", icon: SiReact, color: "#61DAFB" },
      { name: "Flask", icon: SiFlask, color: "#7C3AED" },
      { name: "FastAPI", icon: SiFastapi, color: "#009688" },
      { name: "ASP.NET Core", icon: SiDotnet, color: "#512BD4" },
      { name: ".NET MAUI", icon: SiDotnet, color: "#512BD4" },
      { name: "Entity Framework Core", icon: SiDotnet, color: "#512BD4" },
      { name: "RESTful API", icon: TbApi, color: ACCENT },
    ],
  },
  {
    category: "Cloud & DevOps",
    items: [
      { name: "Docker", icon: SiDocker, color: "#2496ED" },
      { name: "GCP Cloud Run", icon: SiGooglecloud, color: "#4285F4" },
      { name: "AWS EC2", icon: FaAws, color: "#FF9900" },
      { name: "Azure", icon: VscAzure, color: "#0078D4" },
      { name: "GitHub Actions", icon: SiGithubactions, color: "#2088FF" },
      { name: "Git", icon: SiGit, color: "#F05032" },
    ],
  },
  {
    category: "Data, AI & Testing",
    items: [
      { name: "PostgreSQL", icon: SiPostgresql, color: "#4169E1" },
      { name: "MySQL", icon: SiMysql, color: "#4479A1" },
      { name: "MSSQL", icon: TbServer, color: ACCENT },
      { name: "pandas", icon: SiPandas, color: "#E70488" },
      { name: "scikit-learn", icon: SiScikitlearn, color: "#F7931E" },
      { name: "LangGraph", icon: SiLangchain, color: ACCENT },
      { name: "pytest", icon: SiPytest, color: "#0A9EDC" },
    ],
  },
];

/* -------------------------------- Projects ------------------------------- */

export type { Category };

export interface ArchNode {
  label: string;
  sub?: string;
}
export interface ArchLayer {
  title: string;
  nodes: ArchNode[];
}
export interface Architecture {
  summary?: string;
  layers: ArchLayer[];
}
export interface ResultFigure {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}

export interface Project {
  id?: number;
  slug: string;
  title: string;
  /** A project can belong to several types (e.g. an AI hackathon team build). */
  categories: Category[];
  period: string;
  /** Order on the site: 1 comes first; projects without one go last. */
  rank?: number;
  /** Most recent month as YYYYMM — used when visitors sort by date. */
  dateValue: number;
  /** Highlighted as a recommended pick (shows a star on the card). */
  featured?: boolean;
  role: string;
  oneLiner: string;
  tags: string[];
  metric?: string;
  award?: string;
  image: string;
  /** How the screenshot fits its frame. Default "cover" (fill + crop);
   *  "contain" shows the whole image letterboxed; "fill" stretches to fill
   *  the frame with no crop (slight distortion) for wide/tall banners. */
  imageFit?: "cover" | "contain" | "fill";
  /** Optional object-position for the detail-page hero background. */
  heroPosition?: string;
  repo?: string;
  /** Shown instead of the repo button when the code isn't public. */
  repoNote?: string;
  /** A repo to track in the private owner dashboard only (e.g. a private repo).
   *  Never surfaced publicly — used solely for owner-only metrics. */
  metricsRepo?: string;
  live?: string;
  story: {
    background: string;
    challenge: string;
    approach: string;
    outcome: string;
  };
  /** Figures explaining how the system works, shown before the results. */
  howItWorks?: ResultFigure[];
  /** A project shows its result figures, its architecture diagram, or both. */
  results?: ResultFigure[];
  architecture?: Architecture;
  /** Internal note: flags story details inferred beyond the CV — Tony to refine. */
  note?: string;
}

const allProjects: Project[] = [
  /* ----------------------------- AI & Data ----------------------------- */
  {
    slug: "multi-agent-code-repair",
    title: "When Does Root-Cause Analysis Pay Off?",
    categories: ["AI & Data", "Team & Course"],
    period: "Jun – Sep 2026",
    dateValue: 202609,
    featured: true,
    role: "MSc Dissertation · University of Birmingham",
    oneLiner:
      "A controlled study of feedback strategies in multi-agent LLM code repair — does diagnosing a bug before fixing it beat simply trying again? 6,810 task-runs say: not yet.",
    tags: ["Python", "LangGraph", "LLM evaluation", "Statistics", "pytest"],
    metric: "Feedback ~2× repair rate · 6,810 runs",
    image: "/images/projects/rca/repair-rate.png",
    repoNote: "Private repository",
    story: {
      background:
        "Multi-agent code-repair systems increasingly diagnose a root cause before repairing a program, on the assumption that finding the cause produces a better fix. Few studies compare that with simply spending the same call budget on more independent attempts. My MSc dissertation measured it.",
      challenge:
        "Isolate the feedback step in an otherwise fixed generate–execute–repair loop and price each piece of diagnostic machinery fairly — same pipeline, same model, same call budget, and no hidden-test content ever reaching a prompt.",
      approach:
        "I designed a five-rung ladder — best-of-k resampling, raw execution feedback, free-form self-diagnosis, a fixed root-cause schema and an isolated Analyzer agent — built as LangGraph state machines over shared nodes, with offline tests asserting that no hidden-suite output or Coder history leaks where it shouldn't. Runs crossed HumanEval+ and LiveCodeBench with Llama 3.3 70B and 3.1 8B, three repetitions per cell: 6,810 task-runs. I spotted 27 of 63 LiveCodeBench tasks returning the same terminal error in every cell and traced 16 of them to the benchmark scorer itself; I quarantined 945 runs, rebuilt the scorer and validated it with an oracle probe and a deliberately corrupted control. Implementation was AI-assisted to my specifications: I recorded seven episodes where assistant output had to be corrected or rejected, and had every reported statistic re-derived from the raw runs before submission.",
      outcome:
        "Execution feedback nearly doubled the repair rate (0.264 → 0.514) and gave the 70B model +4.1 pp solve rate over call-matched resampling. Nothing above it — free-form reflection, a root-cause schema or an isolated Analyzer — added a reliable gain, and resampling was the cheapest per problem solved in every cell, by 1.8–4.2×. The practical rule: before adding a diagnosis step, check that the feedback can name the failure and that the diagnosis beats the class prior.",
    },
    howItWorks: [
      {
        src: "/images/projects/rca/pipeline.png",
        alt: "Pipeline diagram: the Coder generates a program, the Executor runs it; a hidden suite scores pass or fail and is never shown to the model, while a visible channel of worked examples feeds a diagnosis step, after which the Coder repairs and the loop repeats until pass or budget exhausted",
        caption:
          "The repair loop, held fixed throughout. The Coder generates a program and a deterministic Executor runs it. A hidden suite decides pass or fail but never reaches a prompt; feedback comes only from a separate visible channel. The diagnosis step is the one thing that changes between conditions.",
        width: 1692,
        height: 984,
      },
      {
        src: "/images/projects/rca/ladder.png",
        alt: "The condition ladder: C0 samples and executes; C1 generates, executes and repairs; C2 and C3 add a diagnose step in the Coder's own thread; C4 adds an isolated Analyzer before repair",
        caption:
          "The five conditions. Each rung adds one component — execution feedback, a diagnosis turn, a fixed schema, then an isolated Analyzer agent — so each step up prices one design decision.",
        width: 1925,
        height: 1025,
      },
    ],
    results: [
      {
        src: "/images/projects/rca/repair-rate.png",
        alt: "Bar chart of repair rate by condition: C0 resampling 0.264, C1 raw feedback 0.514, C2 free-form 0.500, C3 schema 0.556, C4 isolated Analyzer 0.403",
        caption:
          "Repair rate on 72 shared failing starts (HumanEval+, 70B). Execution feedback nearly doubles it; the isolated Analyzer (C4) falls back.",
        width: 1116,
        height: 612,
      },
      {
        src: "/images/projects/rca/solve-rate.png",
        alt: "Four bar charts of solve rate by condition for HumanEval+ and LiveCodeBench with the 70B and 8B models",
        caption:
          "Solve rate in all four cells. Every repair strategy beats resampling for the 70B model and falls below it for the 8B.",
        width: 2200,
        height: 1600,
      },
      {
        src: "/images/projects/rca/cost-accuracy.png",
        alt: "Four scatter plots of solve rate against thousand tokens per task, with C0 resampling marked by grey lines",
        caption:
          "Solve rate against tokens spent per task. No strategy lands in the upper-left quadrant: none beats resampling on both accuracy and cost.",
        width: 2200,
        height: 1600,
      },
    ],
  },
  {
    slug: "regulens",
    title: "ReguLens",
    categories: ["AI & Data", "Hackathon", "Team & Course"],
    period: "Jun 2026",
    dateValue: 202606,
    featured: true,
    role: "Team · UKFIN+ Hackathon",
    oneLiner:
      "A compliance early-warning platform that helps regulators like the FCA analyse consumer complaints and flag emerging harm early.",
    tags: ["Python", "FastAPI", "React", "NLP", "LLM"],
    metric: "130,000+ complaints · recognised by the judges",
    image: "/images/projects/regulens.png",
    repo: "https://github.com/Ynot1996/ukfin-london",
    live: "https://ukfin-london.vercel.app",
    story: {
      background:
        "Regulators like the FCA receive huge volumes of consumer complaints, but spotting systemic harm across them is slow and largely manual.",
      challenge:
        "Read the entire complaints corpus, group recurring problems, and decide what a supervision team should act on first.",
      approach:
        "ReguLens runs an LLM-driven pipeline over 130,000+ complaint records to cluster recurring harm, then ranks each cluster by severity and volume. A FastAPI service exposes live metrics and an escalation queue to a React dashboard, so supervisors see the highest-priority issues first.",
      outcome:
        "A supervision tool that turns a raw complaints firehose into a ranked, actionable early-warning list.",
    },
    architecture: {
      summary:
        "Complaints flow through an NLP/LLM pipeline that clusters and ranks harm, surfaced to supervisors via a React dashboard.",
      layers: [
        { title: "Client", nodes: [{ label: "React Dashboard", sub: "ranked harm views" }] },
        { title: "API", nodes: [{ label: "FastAPI", sub: "live metrics · escalation queue" }] },
        {
          title: "Analysis Pipeline",
          nodes: [
            { label: "Ingestion", sub: "130,000+ complaints" },
            { label: "NLP / LLM Clustering" },
            { label: "Severity Ranking" },
          ],
        },
        {
          title: "Data",
          nodes: [{ label: "Complaints Store" }, { label: "Clusters / Scores" }],
        },
      ],
    },
  },
  {
    slug: "house-price-predictor",
    title: "Birmingham House Price Predictor",
    categories: ["AI & Data"],
    period: "Jan 2026",
    dateValue: 202601,
    role: "Personal project",
    oneLiner:
      "A machine-learning model that forecasts UK house prices from 913,320 HM Land Registry records.",
    tags: ["Python", "scikit-learn", "Pandas", "Random Forest"],
    metric: "913,320 records · R² 0.46",
    image: "/images/projects/house-price.jpg",
    repo: "https://github.com/Ynot1996/Birmingham-House-Price-Predictor",
    story: {
      background:
        "UK house prices are noisy and intensely location-driven. I wanted to see how far a classic model could go on real HM Land Registry data for 2024, forecasting 2025 valuations.",
      challenge:
        "The first model had a negative R² — literally worse than predicting the average. The signal was being drowned by noisy features and temporal leakage.",
      approach:
        "I engineered an 'Area_Type_Avg' feature (average price by postcode area and property type via target encoding), removed the 'Month' variable to eliminate temporal bias, and tuned a Random Forest (e.g. max_depth=10) with Pandas and scikit-learn for feature selection.",
      outcome:
        "R² climbed from negative to 0.4624 with overfitting under control — a clean demonstration that thoughtful feature engineering beats raw model complexity.",
    },
    architecture: {
      summary:
        "A classic supervised-learning pipeline from raw registry data to an evaluated model.",
      layers: [
        { title: "Data Source", nodes: [{ label: "HM Land Registry", sub: "913,320 rows (2024)" }] },
        {
          title: "Preprocessing",
          nodes: [
            { label: "Cleaning" },
            { label: "Target Encoding", sub: "Area_Type_Avg" },
            { label: "Feature Selection", sub: "drop Month bias" },
          ],
        },
        {
          title: "Model",
          nodes: [
            { label: "Random Forest" },
            { label: "Hyperparameter Tuning", sub: "max_depth=10" },
          ],
        },
        { title: "Evaluation", nodes: [{ label: "R² = 0.4624" }, { label: "Validation" }] },
      ],
    },
  },
  /* ----------------------------- Hackathon ----------------------------- */
  {
    slug: "eduinvest",
    title: "EduInvest",
    categories: ["Hackathon", "Team & Course"],
    period: "Mar 2026",
    dateValue: 202603,
    role: "Team · FrontierTechX Hackathon",
    award: "🏆 1st Prize · FrontierTechX",
    oneLiner:
      "A decentralised Income Share Agreement platform on Solana with trustless escrow and immutable repayment terms.",
    tags: ["Solana", "Smart Contracts", "Web3", "React", "FinTech"],
    metric: "🏆 1st Prize",
    image: "/images/projects/eduinvest.jpeg",
    imageFit: "contain",
    repo: "https://github.com/Ynot1996/hackathon_project_ISA",
    story: {
      background:
        "Income Share Agreements let students fund their education by pledging a share of future income — but trust and transparency are hard to guarantee. Our team asked what a blockchain could add.",
      challenge:
        "Within a hackathon timebox, design and ship a system where repayment terms can't be quietly changed and escrow is genuinely trustless.",
      approach:
        "We architected a decentralised ISA platform on the Solana blockchain. Smart contracts automate fund escrow and lock repayment terms immutably, giving global investors transparency end-to-end.",
      outcome:
        "Won 1st Prize at FrontierTechX — recognised for the clarity of the architecture and a real fintech use case.",
    },
    architecture: {
      summary:
        "A React dApp talks to on-chain Solana programs for escrow and repayment, with an off-chain layer for reads.",
      layers: [
        { title: "Client", nodes: [{ label: "React dApp" }, { label: "Wallet", sub: "Solana wallet adapter" }] },
        {
          title: "On-chain Programs",
          nodes: [
            { label: "Escrow Contract" },
            { label: "Repayment Terms", sub: "immutable" },
          ],
        },
        { title: "State", nodes: [{ label: "Solana Ledger", sub: "on-chain accounts" }] },
        { title: "Off-chain", nodes: [{ label: "Indexer / UI Data" }] },
      ],
    },
  },
  {
    slug: "logistics-brochure-extractor",
    title: "Logistics Brochure Extractor",
    categories: ["AI & Data", "Full-stack & Side"],
    period: "Nov – Dec 2026",
    dateValue: 202612,
    role: "Solo build",
    oneLiner:
      "Turns agents' sales brochures for European logistics warehouses into a validated investment database — Claude extracts, deterministic Python decides what can be trusted.",
    tags: ["Python", "Claude API", "Pydantic", "pdfplumber", "SQLite", "Streamlit"],
    metric: "Error-injection test: 34/34 corrupted fields caught",
    image: "/images/projects/logistics.png",
    imageFit: "contain",
    repo: "https://github.com/Ynot1996/logistics-brochure-extractor",
    live: "https://logistics-brochure-extractor-n9em5e6c9es3aoffmes2gx.streamlit.app",
    story: {
      background:
        "Real-estate investment teams receive warehouse sales brochures as PDFs in every layout, language, unit and currency. Turning them into comparable numbers — area, passing rent, vacancy, asking price, net initial yield — is slow, manual work.",
      challenge:
        "An LLM can read any layout, but an extracted figure is only useful to an investment team if it can be trusted. The system has to catch invented quotes, mis-typed numbers, wrong units and figures that don't reconcile — and prove it catches them.",
      approach:
        "pdfplumber parses the text (scanned PDFs go to Claude as a document block); Claude returns a typed Pydantic object with each value as stated plus a verbatim evidence quote. Everything after that is deterministic Python: source grounding checks every number and name actually appears in the PDF, business rules convert sqm ↔ sq ft, annualise monthly rents, reconcile tenancy schedules against headline totals and recalculate the net initial yield from rent and price. Records land in SQLite and an analyst approves them in a Streamlit review worksheet with a full edit audit trail.",
      outcome:
        "Correctness is measured, not assumed: an error-injection test corrupts known-good extractions in 17 realistic ways and all 34 are caught, a hand-labelled golden set scores accuracy field by field, and 37 tests run in CI on every push. The public demo runs without an API key in rule-based mode.",
    },
    architecture: {
      summary:
        "The LLM extracts; code computes and verifies. Nothing reaches the database without passing deterministic checks or a human review.",
      layers: [
        { title: "Input", nodes: [{ label: "PDF brochures", sub: "text layer or scanned" }] },
        {
          title: "Extract",
          nodes: [
            { label: "pdfplumber", sub: "text per page" },
            { label: "Claude", sub: "Pydantic structured output" },
            { label: "Rule-based baseline", sub: "offline regex" },
          ],
        },
        {
          title: "Verify",
          nodes: [
            { label: "Source grounding", sub: "every value in its quote" },
            { label: "Business rules", sub: "units · rent · NIY · schedule" },
          ],
        },
        { title: "Store", nodes: [{ label: "SQLite", sub: "upsert · edit audit trail" }] },
        { title: "Review", nodes: [{ label: "Streamlit worksheet", sub: "approve · CSV export" }] },
      ],
    },
  },
  {
    slug: "life200",
    title: "Life200",
    categories: ["AI & Data", "Full-stack & Side"],
    period: "Oct 2026 – now",
    dateValue: 202610,
    featured: true,
    role: "Solo build · live",
    oneLiner:
      "A job search and application assistant for international applicants: junior and intern roles in the UK, Singapore, Japan and Taiwan, from tech to finance and healthcare, filtered by each market's visa and eligibility rules, with AI-drafted CVs, cover letters and interview answers.",
    tags: ["Python", "Streamlit", "PostgreSQL", "SQLAlchemy", "scikit-learn", "Gemini API"],
    metric: "2,700+ junior jobs · 4 markets · fact-checked AI drafts",
    image: "/images/projects/life200.png",
    repo: "https://github.com/Ynot1996/life200",
    live: "https://life200.streamlit.app",
    story: {
      background:
        "Applying for a first job abroad means checking every advert for visa and eligibility rules, rewriting the same CV for each role, and losing track of where each application stands.",
      challenge:
        "Each market has its own barrier: a sponsor licence in the UK, a minimum salary for Singapore's Employment Pass, language requirements in Japan, university requirements in Taiwan. And an LLM that helps with the writing can also invent experience the applicant doesn't have.",
      approach:
        "Jobs come from Adzuna, Japan Dev, Jooble and the public careers boards (Greenhouse, Lever and Ashby) of about 130 employers. An employer's own posting links to its application page, replaces the job board's copy, and is hidden once the employer takes it down. Transparent rules sort every job into one of 12 types, from software to finance and healthcare, tag it for its market and keep the reason, and UK employers are matched by name to the Home Office sponsor register. Anyone can search: a short welcome flow asks for country, visa, field and level, and the list has filters, multi-level sorting and marks for new, seen and applied jobs. Signing in with Google adds CV import with a review step and undo, jobs ranked against your profile with TF-IDF, a drafted CV and cover letter for each job with Word export, an application tracker with a Schedule page that puts application days and interview rounds on one calendar (click a day to see and edit it), and interview prep organised by round, with versions of each answer. The LLM is told to use only facts from the profile, and a deterministic check then flags any number, email or link that isn't in the source material. You review every draft and submit every application yourself.",
      outcome:
        "A working multi-user app, with over 2,700 junior jobs listed and 143,000 sponsor-register entries in its database as of December 2026. It's live at life200.streamlit.app: anyone can search, signing in with Google adds the profile, tracker, schedule and interview prep, and AI writing is invite-only on the demo. A GitHub Actions job refreshes the job data every day. Every pull request goes through more than 250 tests in pytest, strict mypy and Ruff in GitHub Actions.",
    },
    architecture: {
      summary:
        "Job adverts and the sponsor register are collected, tagged by market rules and stored in PostgreSQL. The Streamlit app reads from there, and every AI draft is checked for unsupported numbers, emails and links before the user reviews it.",
      layers: [
        {
          title: "Sources",
          nodes: [
            { label: "Job sources", sub: "Adzuna · Japan Dev · Jooble · 130 employer boards" },
            { label: "Sponsor register", sub: "UK Home Office" },
          ],
        },
        {
          title: "Ingest",
          nodes: [
            { label: "Tagging + market rules", sub: "job type · visa · language · seniority" },
            { label: "Employer matching", sub: "RapidFuzz" },
            { label: "Daily refresh", sub: "GitHub Actions" },
          ],
        },
        { title: "Data", nodes: [{ label: "PostgreSQL · Neon", sub: "SQLAlchemy 2 · Alembic" }] },
        {
          title: "Services",
          nodes: [
            { label: "Matching", sub: "scikit-learn TF-IDF" },
            { label: "CV + cover letter", sub: "Gemini · Claude optional" },
            { label: "Interview prep", sub: "AI-drafted answers" },
          ],
        },
        { title: "Check", nodes: [{ label: "Fact check", sub: "flags unsupported numbers, emails, links" }] },
        { title: "App", nodes: [{ label: "Streamlit", sub: "Community Cloud · Google sign-in" }] },
      ],
    },
  },

  /* -------------------------- Full-stack & Side ------------------------ */
  {
    slug: "votive",
    title: "Votive",
    categories: ["Full-stack & Side"],
    period: "Oct 2026 – now",
    dateValue: 202610,
    featured: true,
    role: "Solo build · live",
    oneLiner:
      "A cozy online town you explore with other people, in the browser or on a phone: a café street where you learn real recipes at the counters, and a chapel where you can light a candle that burns down in real time.",
    tags: ["TypeScript", "React Three Fiber", "Three.js", "Node.js", "WebSocket", "SQLite", "Stripe"],
    metric: "Live multiplayer · Stripe Checkout · deploys on every push",
    image: "/images/projects/votive-town.png",
    repo: "https://github.com/Ynot1996/votive",
    live: "https://132-145-41-124.sslip.io",
    story: {
      background:
        "Votive started as a single cathedral built to the real scale of Notre-Dame de Paris, where you could queue at the door and light a candle. It has grown into Votive Town: a high street of cafés with a Christmas plaza and a small chapel at the top, explored together with whoever else is online.",
      challenge:
        "A shared place has to feel shared. Other people need to move around you, a full chapel needs a fair queue, a candle has to keep burning after you leave, and a payment can never be trusted to the browser. All of it also has to work on a phone.",
      approach:
        "A Node/TypeScript server owns each place's capacity, a first-come-first-served queue and everyone's position over WebSockets; walk back out and your place passes to the next person in line. At each café counter a recipe is five real decisions, such as how hot to steam milk or how to proof croissants, with a short tip after every answer and a cooking level that grows. Sign-in checks Google and Apple ID tokens and keeps sessions in hashed, HttpOnly cookies. Paid candles go through embedded Stripe Checkout: prices come from the server, fulfilment is safe to repeat, and a webhook covers a browser that closes mid-payment. Five churches, Notre-Dame at real scale among them, are a tap away, each with its own lighting and sound synthesised in the browser, and phones get an on-screen joystick.",
      outcome:
        "Live on an Oracle Cloud server behind Caddy. GitHub Actions typechecks, builds and deploys every push to main, and a failed build deploys nothing. Six places to visit, six recipes across four cafés, and three candles that burn for 4, 15 and 72 hours. Next: going inside the cafés, saving cooking progress to the account, and moderating candle intentions.",
    },
    architecture: {
      summary:
        "A React Three Fiber client talks to one Node/TypeScript server: WebSockets for positions, queues and candles, HTTP for sign-in and payments. The server keeps its state in SQLite and is deployed automatically on every push.",
      layers: [
        {
          title: "Client",
          nodes: [
            { label: "React Three Fiber", sub: "town · churches · phone joystick" },
            { label: "Web Audio", sub: "synthesised sound" },
          ],
        },
        {
          title: "Shared",
          nodes: [
            { label: "shared/", sub: "places · candles · message types" },
          ],
        },
        {
          title: "Transport",
          nodes: [
            { label: "WebSocket", sub: "positions · queue · candles" },
            { label: "HTTP /api", sub: "sign-in · checkout" },
          ],
        },
        {
          title: "Server · Node/TS",
          nodes: [
            { label: "Rooms", sub: "capacity · FIFO queue · 90 s hold" },
            { label: "Auth", sub: "Google · Apple ID tokens" },
            { label: "Payments", sub: "Stripe Checkout · webhook" },
          ],
        },
        {
          title: "Data",
          nodes: [
            { label: "SQLite", sub: "node:sqlite" },
          ],
        },
        {
          title: "Deploy",
          nodes: [
            { label: "Oracle Cloud", sub: "Caddy · systemd" },
            { label: "GitHub Actions", sub: "deploy on push" },
          ],
        },
      ],
    },
  },
  {
    slug: "mypocket",
    title: "MyPocket",
    categories: ["Full-stack & Side"],
    period: "Mar – Sep 2025",
    dateValue: 202509,
    role: "Solo build · 900-hour programme",
    oneLiner:
      "A complete personal-finance system — transactions, budgets and savings goals — with one .NET API serving both web and mobile (MAUI).",
    tags: ["C#", ".NET MAUI", "ASP.NET Core", "Docker", "GCP"],
    metric: "Solo build · web + mobile from one API",
    image: "/images/projects/mypocket.png",
    imageFit: "fill",
    heroPosition: "center 22%",
    repo: "https://github.com/Ynot1996/MyPocketSystem",
    live: "https://mypocket-web-app.azurewebsites.net",
    story: {
      background:
        "Built as the capstone of an intensive 900-hour full-stack bootcamp run by Taiwan's Ministry of Labor, I wanted a real product rather than a toy CRUD app.",
      challenge:
        "Serve web and mobile from a single backend, keep accounting data clean, and secure multi-tier access — all production-deployable.",
      approach:
        "Working single-handedly from the data model and UML design onwards, I built an ASP.NET Core REST API consumed by both a web client and a .NET MAUI mobile app, covering transactions, budgets and savings goals. Access is role-based across Standard, Subscription and Admin tiers with BCrypt-hashed credentials, plus an admin panel for user and subscription management.",
      outcome:
        "Containerised with Docker and deployed via GCP Cloud Run with Google Cloud SQL and GitHub Actions — a fully automated deployment lifecycle.",
    },
    architecture: {
      summary:
        "One ASP.NET Core API serves a web and a MAUI client; a CI/CD pipeline ships containers to GCP.",
      layers: [
        {
          title: "Clients",
          nodes: [
            { label: "Web App" },
            { label: "Mobile App", sub: ".NET MAUI" },
          ],
        },
        { title: "API", nodes: [{ label: "ASP.NET Core", sub: "RESTful · RBAC" }] },
        {
          title: "Services",
          nodes: [
            { label: "Accounting", sub: "transactions · budgets · goals" },
            { label: "Auth / Tiers", sub: "BCrypt" },
            { label: "Admin Panel", sub: "users · subscriptions" },
          ],
        },
        { title: "Data", nodes: [{ label: "Google Cloud SQL" }] },
        { title: "DevOps", nodes: [{ label: "Docker" }, { label: "GitHub Actions" }, { label: "GCP Cloud Run" }] },
      ],
    },
  },
  {
    slug: "museum",
    title: "A Building to Walk Through",
    categories: ["Full-stack & Side"],
    period: "Dec 2026",
    dateValue: 202612,
    role: "Solo build · 3D web",
    oneLiner:
      "My portfolio as a 3D museum in the Cotswolds: scroll to fly in over a lake and walk past each project, hung as a painting made in code, or leave the tour and explore on foot.",
    tags: ["TypeScript", "React", "Three.js", "React Three Fiber", "WebGL", "GLSL"],
    metric: "7 works · guided tour or free walking · no downloaded 3D models",
    image: "/images/projects/museum-pool.jpg",
    repoNote: "Private repository",
    metricsRepo: "https://github.com/Ynot1996/portfolio-v3",
    live: "https://tony-kang-museum.vercel.app",
    story: {
      background:
        "A portfolio is usually a list. I wanted visitors to walk past the work instead: arrive over the fields, step through glass doors, and meet each project the way you would in a gallery. The museum stands in the Cotswolds, between Birmingham, where I studied, and London, where I live now.",
      challenge:
        "Make it feel calm and real rather than like a game demo, let people move through it without feeling motion sick, and keep it smooth on an ordinary laptop and on a phone, all without downloading a single 3D model or image texture.",
      approach:
        "About 5,000 lines of TypeScript generate the building, landscape, trees, visitors, materials and paintings as the page loads. Each painting takes its subject from its project: Life200 is a hand-ruled calendar of two hundred days, Votive a winter street at night. Early versions made people dizzy, so the tour now keeps camera position and heading as separate curves that never overshoot. Between paintings the visitor only sidesteps, and walking and turning speed are both capped. To keep it light, the building is merged into one mesh per material, plants and animals are instanced, shadows are drawn once, and effects step down when the frame rate drops. The pool outside really reflects the museum: the scene is drawn a second time from below the water, limited to the buildings, sky and nearest trees. In free walking, the same boxes that draw the building also stop the visitor, so there is no physics engine.",
      outcome:
        "Seven projects on show, each painting linking to its case study on this site. Visitors can follow the scroll-guided tour or walk around with keyboard and mouse, or by touch. It opens on a clear summer day, and one click brings in the live weather in the Cotswolds, or a preview of fog, rain, snow and the four seasons. Every push to main deploys it.",
    },
    architecture: {
      summary:
        "Scrolling sets where the visitor should be, and every frame the camera moves toward it along the route, within a walking pace. In free walking, keys or touch move the visitor and the building's own geometry stops them.",
      layers: [
        {
          title: "Input",
          nodes: [
            { label: "Lenis", sub: "scroll → tour position" },
            { label: "Free walking", sub: "keyboard · mouse · touch" },
            { label: "Open-Meteo", sub: "live weather" },
          ],
        },
        {
          title: "Movement",
          nodes: [
            { label: "Tour route", sub: "position + heading curves · speed caps" },
            { label: "Collision", sub: "from the building's own geometry" },
          ],
        },
        {
          title: "Scene",
          nodes: [
            { label: "React Three Fiber", sub: "museum · countryside · weather" },
            { label: "Generated in code", sub: "materials · trees · paintings" },
          ],
        },
        {
          title: "Render",
          nodes: [
            { label: "GLSL shaders", sub: "pool reflection · clouds · snow" },
            { label: "Postprocessing", sub: "ambient occlusion · bloom · ACES" },
            { label: "Adaptive quality", sub: "steps down with the frame rate" },
          ],
        },
        {
          title: "Deploy",
          nodes: [
            { label: "Vercel", sub: "static build on every push" },
          ],
        },
      ],
    },
  },
  {
    slug: "portfolio-cms",
    title: "Portfolio & CMS",
    categories: ["Full-stack & Side"],
    period: "Jun – Dec 2026",
    dateValue: 202612,
    role: "Solo build",
    oneLiner: "The site you're on: a static-fast Next.js portfolio whose owner can log in and edit any project in place, backed by a headless CMS and PostgreSQL.",
    tags: ["Next.js", "TypeScript", "Payload CMS", "PostgreSQL", "Tailwind CSS", "Vercel"],
    metric: "Edits go live on save, while visitors still get static pages",
    image: "/images/projects/portfolio.png",
    repo: "https://github.com/Ynot1996/portfolio_v2",
    story: {
      background: "The first version kept every project, skill and milestone in one TypeScript file. It was fast and simple, but fixing a typo meant a code change, a pull request and a deployment.",
      challenge: "Make the content editable without giving up what a static site does well. Visitors should download no editor and wait for no database, a saved change should appear straight away, and the site should stay up even if the CMS does not.",
      approach: "Content moved to a separate Payload CMS on PostgreSQL, and the site reads it over REST into cached static pages. The owner logs in on the site itself and clicks any text to change it; that editor is a separate bundle, loaded only on a browser that has logged in. Every save passes through a small proxy that forwards it to the CMS and clears the page cache once the CMS accepts it. The CMS alone decides who may write, and a save is refused if someone changed the same field in the meantime.",
      outcome: "Projects, skills and the journey timeline can all be edited on the page or in the admin, with no deployment. Pages are still served as static HTML, and if the CMS can't be reached the site falls back to a copy of the content kept in the code.",
    },
    architecture: {
      summary: "Reads are cached static pages; only the owner's writes travel through to the CMS, and each accepted write refreshes the cache.",
      layers: [
        {
          title: "Browser",
          nodes: [
            { label: "Visitor", sub: "static pages" },
            { label: "Owner", sub: "in-page editor" },
          ],
        },
        {
          title: "Site",
          nodes: [
            { label: "Next.js", sub: "cached pages · ISR" },
            { label: "Write proxy", sub: "forward · clear cache" },
          ],
        },
        {
          title: "Content API",
          nodes: [
            { label: "Payload CMS", sub: "REST · login · access rules" },
          ],
        },
        {
          title: "Data",
          nodes: [
            { label: "PostgreSQL", sub: "Neon" },
          ],
        },
      ],
    },
  },

  /* ---------------------------- Team & Course -------------------------- */
  {
    slug: "flashlearn",
    title: "FlashLearn",
    categories: ["Team & Course"],
    period: "Jan – Apr 2026",
    dateValue: 202604,
    role: "Led architecture · team of 5",
    oneLiner:
      "A Python CS-learning platform built by a 5-person Agile team, with a security-first design.",
    tags: ["Python", "Flask", "UML", "Agile", "Security"],
    metric: "5-person Agile · 2 sprints",
    image: "/images/projects/flashlearn.png",
    repo: "https://github.com/Ynot1996/BUS-Group-Project",
    story: {
      background:
        "A University of Birmingham team project to build a platform that helps people learn computer-science fundamentals.",
      challenge:
        "Coordinate five people across two high-intensity sprints while keeping the architecture coherent and the platform secure.",
      approach:
        "I led the system-architecture phase, producing three UML diagram types (Use Case, Class, Sequence) to map 5+ complex user interactions and backend workflows, and hardened the platform with salted password hashing and Flask session management to neutralise rainbow-table attacks. I also ran the team's Git/GitHub and Trello workflow across both sprints.",
      outcome:
        "A working, security-conscious learning platform delivered on an Agile cadence.",
    },
    architecture: {
      layers: [
        { title: "Client", nodes: [{ label: "Browser UI" }] },
        { title: "Application", nodes: [{ label: "Flask App", sub: "routes + sessions" }] },
        {
          title: "Domain & Security",
          nodes: [
            { label: "Auth", sub: "salted hashing" },
            { label: "Learning Logic" },
          ],
        },
        { title: "Data", nodes: [{ label: "Database" }] },
      ],
    },
  },
  {
    slug: "focusedgroup",
    title: "Focused Group",
    categories: ["AI & Data", "Full-stack & Side"],
    period: "2023 – 2026",
    dateValue: 202611,
    role: "Solo rebuild · from an ITRI capstone",
    oneLiner:
      "A stock-forecasting web app that predicts next-session direction and an 80% price range for major US & UK indices — and trains a model on demand for any ticker you type in.",
    tags: ["Python", "Flask", "scikit-learn", "Gradient Boosting", "FinTech"],
    metric: "Walk-forward backtested, no cherry-picking",
    image: "/images/projects/focusedgroup.png",
    repo: "https://github.com/Ynot1996/focusedgroup",
    live: "https://focusedgroup.onrender.com",
    story: {
      background:
        "What began as my ITRI AI & Big Data capstone I rebuilt from the ground up into a production stock-forecasting app. Daily index direction is close to unpredictable, so the goal was a tool that is genuinely useful and honest — not one that inflates its accuracy.",
      challenge:
        "Forecast next-session direction and a price range for live markets without fooling myself — no look-ahead leakage, no cherry-picked accuracy — while still making single-ticker inference fast enough to run live in the browser.",
      approach:
        "The served model is a gradient-boosted tree (scikit-learn HistGradientBoostingClassifier) for probability-of-up, plus two quantile regressors for the 80% price range, over 19 leakage-safe price/volume features. Everything is scored by an expanding-window walk-forward backtest against naive baselines (AUC, Brier, Sharpe, coverage). Heavy training runs offline via GitHub Actions and writes JSON artifacts the Flask app simply reads, so index forecasts are instant while any typed ticker is trained on demand in ~3–6s. The original LSTM is kept only as a reference benchmark — gradient-boosted trees were simpler, faster and no worse.",
      outcome:
        "A bilingual (EN / 中文) four-tab dashboard — forecasts, performance charts, a model explainer and live market news — that openly reports ~54% accuracy alongside the full model comparison and calibration, retrains itself daily and deploys automatically.",
    },
    architecture: {
      summary:
        "Offline training (GitHub Actions, daily) writes JSON artifacts; a Flask app reads them for instant index forecasts and trains any typed ticker on demand.",
      layers: [
        { title: "Client", nodes: [{ label: "Dashboard", sub: "Jinja · ApexCharts · EN/中文" }] },
        {
          title: "Web app (Flask)",
          nodes: [
            { label: "Blueprints + i18n" },
            { label: "POST /api/predict", sub: "live inference" },
          ],
        },
        {
          title: "Prediction",
          nodes: [
            { label: "Artifact loader" },
            { label: "On-demand trainer", sub: "any ticker · ~3–6s" },
          ],
        },
        {
          title: "Offline ML · daily",
          nodes: [
            { label: "Yahoo Finance OHLCV" },
            { label: "19 leakage-safe features" },
            { label: "GBDT + quantiles" },
            { label: "Walk-forward backtest" },
          ],
        },
        { title: "Data", nodes: [{ label: "JSON artifacts" }, { label: "SQLite news" }] },
      ],
    },
  },
  {
    slug: "ooxx",
    title: "OOXX — Tic-Tac-Toe",
    categories: ["Full-stack & Side"],
    period: "Mar 2025",
    dateValue: 202503,
    role: "Personal side project",
    oneLiner:
      "A browser Tic-Tac-Toe game drilling front-end fundamentals — state, win detection, clean CSS.",
    tags: ["JavaScript", "CSS", "DOM", "Game"],
    image: "/images/projects/ooxx.png",
    imageFit: "contain",
    repo: "https://github.com/Ynot1996/ooxx",
    live: "https://ynot1996.github.io/ooxx/",
    story: {
      background:
        "A from-scratch Tic-Tac-Toe to drill the fundamentals — the DOM, state management and styling.",
      challenge:
        "Tracking game state and detecting wins and draws reliably across every board configuration.",
      approach:
        "I implemented the board and turn logic in vanilla JavaScript with a tidy, responsive CSS layout.",
      outcome: "A small but complete, fully playable game.",
    },
    architecture: {
      layers: [
        { title: "View", nodes: [{ label: "Board UI", sub: "CSS grid" }] },
        {
          title: "Logic",
          nodes: [
            { label: "Turn State" },
            { label: "Win / Draw Check" },
          ],
        },
        { title: "Render", nodes: [{ label: "DOM Update" }] },
      ],
    },
  },
];

// Most important first. The CMS has its own copy of this order (projects.rank).
const ORDER = [
  "multi-agent-code-repair",
  "life200",
  "votive",
  "regulens",
  "portfolio-cms",
  "museum",
  "mypocket",
  "flashlearn",
  "logistics-brochure-extractor",
  "eduinvest",
  "focusedgroup",
  "house-price-predictor",
  "ooxx",
];
export const projects: Project[] = allProjects
  .map((p) => ({ ...p, rank: ORDER.includes(p.slug) ? ORDER.indexOf(p.slug) + 1 : undefined }))
  .sort(byRank);

// Honest, verifiable numbers. The project count is derived from `projects`
// so it never drifts out of sync when projects are added or removed.
export const stats: Stat[] = [
  { label: "Featured projects", value: projects.length, suffix: "" },
  { label: "1st-prize hackathon", value: 1, suffix: "" },
  { label: "Bootcamp hours", value: 1250, suffix: "+" },
  { label: "Public repositories", value: 20, suffix: "+" },
];

/* -------------------------------- Timeline ------------------------------- */

export type MilestoneKind =
  | "education"
  | "work"
  | "project"
  | "award"
  | "milestone";

export type Phase = "Finance & economics" | "Foundation" | "Birmingham" | "London";

export interface Milestone {
  id?: number;
  year: string;
  period: string;
  title: string;
  org: string;
  description: string;
  kind: MilestoneKind;
  phase: Phase; // groups the rail into a pre-transition career vs the engineering journey
  slug?: string; // links to a project detail page when relevant
}

// Oldest → newest (rendered left → right). Four phases: the pre-transition
// finance & economics career, the pivot into software, the MSc in
// Birmingham, then the move to London.
export const timeline: Milestone[] = [
  /* ------------------- Phase 1 — finance & economics ------------------- */
  {
    year: "2015",
    period: "Sep 2015 – Jun 2019",
    title: "B.A. Economics",
    org: "Fu Jen Catholic University, Taiwan",
    description:
      "Foundations in data, behaviour and systems thinking that still inform how I approach software and product problems.",
    kind: "education",
    phase: "Finance & economics",
  },
  {
    year: "2020",
    period: "Dec 2020 – May 2021",
    title: "Citigold Acquisition Officer",
    org: "Citibank · Wealth Management",
    description:
      "Data-driven analysis of client portfolios to identify market opportunities and refine investment strategy, contributing 3–5% account growth per quarter.",
    kind: "work",
    phase: "Finance & economics",
  },
  {
    year: "2021",
    period: "Sep 2021 – May 2022",
    title: "Audit Innovation Staff",
    org: "Deloitte · Skills Development Hub",
    description:
      "Built VBA automation for a system migration across 50+ client entities, eliminating repeated manual reconciliation.",
    kind: "work",
    phase: "Finance & economics",
  },
  {
    year: "2022",
    period: "Sep 2022 – Feb 2023",
    title: "Assistant Relationship Manager",
    org: "Bank of East Asia · Corporate Lending",
    description:
      "Rebuilt internal risk reporting for a USD 120M corporate lending portfolio into a visual workflow, cutting preparation time by around 20%.",
    kind: "work",
    phase: "Finance & economics",
  },

  /* ------------------- Phase 2 — software engineering ------------------ */
  {
    year: "2023",
    period: "Feb – May 2023",
    title: "AI & Big Data Course",
    org: "Industrial Technology Research Institute (ITRI)",
    description:
      "A 350-hour program in IT fundamentals, front/back-end and applied AI. Capstone: a stock-forecasting web app (focusedgroup) — later rebuilt solo into a gradient-boosted, walk-forward-backtested product.",
    kind: "education",
    phase: "Foundation",
    slug: "focusedgroup",
  },
  {
    year: "2023",
    period: "Nov 2023",
    title: "Crash Course on Python",
    org: "Google · Coursera",
    description:
      "Formalised Python foundations as I committed to the move into software engineering.",
    kind: "milestone",
    phase: "Foundation",
  },
  {
    year: "2024",
    period: "Jun 2024 – Mar 2025",
    title: "Self-directed transition to software",
    org: "Career break · self-study",
    description:
      "Dedicated time to a self-driven career change — mastering modern web fundamentals daily and building my first personal website.",
    kind: "milestone",
    phase: "Foundation",
  },
  {
    year: "2025",
    period: "Mar – Sep 2025",
    title: "MyPocket — Full-stack Capstone",
    org: "900-hour Program · Ministry of Labor",
    description:
      "Capstone of an intensive 900-hour programme: a personal finance system built single-handedly, with one ASP.NET Core API serving web and .NET MAUI clients and RBAC across three tiers.",
    kind: "project",
    phase: "Foundation",
    slug: "mypocket",
  },
  {
    year: "2026",
    period: "Jan 2026",
    title: "Birmingham House Price Predictor",
    org: "Personal project",
    description:
      "Random Forest on 913,320 HM Land Registry records; feature engineering took R² from negative to 0.46.",
    kind: "project",
    phase: "Birmingham",
    slug: "house-price-predictor",
  },
  {
    year: "2026",
    period: "Jan – Apr 2026",
    title: "FlashLearn",
    org: "University of Birmingham",
    description:
      "Led the architecture for a 5-person Agile CS learning platform, with UML modelling and a security-first build.",
    kind: "project",
    phase: "Birmingham",
    slug: "flashlearn",
  },
  {
    year: "2026",
    period: "Mar 2026",
    title: "EduInvest — 1st Prize 🏆",
    org: "FrontierTechX Hackathon",
    description:
      "A decentralised ISA platform on Solana using smart contracts for trustless escrow and immutable repayment terms.",
    kind: "award",
    phase: "Birmingham",
    slug: "eduinvest",
  },
  {
    year: "2026",
    period: "Jun 2026",
    title: "ReguLens",
    org: "UKFIN+ Hackathon",
    description:
      "A compliance early-warning platform for regulators like the FCA — an LLM-driven pipeline over 130,000+ complaints, surfaced via React + FastAPI.",
    kind: "project",
    phase: "Birmingham",
    slug: "regulens",
  },
  {
    year: "2026",
    period: "Jun – Sep 2026",
    title: "MSc Dissertation",
    org: "Root-cause analysis in LLM code repair",
    description:
      "A controlled study of feedback strategies in multi-agent LLM code repair across 6,810 task-runs.",
    kind: "project",
    phase: "Birmingham",
    slug: "multi-agent-code-repair",
  },

  /* ----------------------- Phase 4 — a new chapter ---------------------- */
  {
    year: "2026",
    period: "Sep 2026",
    title: "Moved to London",
    org: "A new chapter",
    description:
      "Relocated to London after the MSc to start the next stage of my engineering career.",
    kind: "milestone",
    phase: "London",
  },
  {
    year: "2026",
    period: "Oct 2026 – now",
    title: "Life200",
    org: "Live",
    description: "Job search and application assistant for international applicants: junior roles across 12 fields, with filters for visa and eligibility rules in four markets.",
    kind: "project",
    phase: "London",
    slug: "life200",
  },
  {
    year: "2026",
    period: "Oct 2026 – now",
    title: "Votive",
    org: "Live",
    description: "A cozy online town to explore with others: cafés with real recipes, and a chapel with candles that burn in real time.",
    kind: "project",
    phase: "London",
    slug: "votive",
  },
  {
    year: "2026",
    period: "Nov – Dec 2026",
    title: "Logistics Brochure Extractor",
    org: "Personal project",
    description: "Turns warehouse sales brochures into a validated investment database — Claude extracts, deterministic Python checks every figure.",
    kind: "project",
    phase: "London",
    slug: "logistics-brochure-extractor",
  },
];

export const getProject = (slug: string) =>
  projects.find((p) => p.slug === slug);
