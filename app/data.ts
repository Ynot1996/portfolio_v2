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
  SiHtml5,
} from "react-icons/si";
import { GrOracle } from "react-icons/gr";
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
  /** Where the number leads: a place on the site, or an address. */
  href: string;
  /** What is behind the number, shown on hover. */
  note: string;
  /** The words that go with the arrow under the note. */
  go: string;
}

// `stats` is defined after the `projects` array so the project count can be
// derived rather than hand-maintained — see the export below.

/* -------------------------------- Services ------------------------------- */

/** Freelance work on offer, shown on /services. */
export interface Service {
  id?: number;
  title: string;
  blurb: string;
  /** What the client gets. Lines starting with "- " become a list. */
  included: string;
  tags: string[];
  /** Slugs of the projects that show it has been done before. */
  projects: string[];
  /** e.g. "from £X". Empty: quoted by email. */
  startingPrice?: string;
}

export const services: Service[] = [
  {
    title: "Websites you can edit yourself",
    blurb: "A fast website where you log in, click the text and change it. You don't need a developer, or any code, to keep it up to date.",
    included:
      "- Text, projects and articles can all be changed on the page itself, and show as soon as you save.\n- Pages are ready-made for visitors, so they open quickly on a computer or a phone.\n- If the editing system goes down, the site stays up with a built-in copy.\n- Search engines and AI assistants are told what each page is about.",
    tags: ["Next.js", "TypeScript", "Payload CMS", "PostgreSQL"],
    projects: ["portfolio-cms"],
  },
  {
    title: "AI that turns PDFs into data you can check",
    blurb: "Brochures, reports or forms go in as PDFs and come out as a spreadsheet, and every value comes with the words it was taken from.",
    included:
      "- AI reads each PDF, even when every one has its own layout.\n- Ordinary code then checks that each value really is in the document.\n- Someone on your side approves each record before it is exported.\n- I tested these checks by putting in errors on purpose: they caught all 34 wrong fields.",
    tags: ["Python", "Claude API", "Pydantic", "Streamlit"],
    projects: ["logistics-brochure-extractor"],
  },
  {
    title: "3D and multiplayer experiences for the web",
    blurb: "A place people can walk around in their browser, alone or together, with nothing to download.",
    included:
      "- It opens from a link, on a computer or a phone.\n- Visitors can be there at the same time and see each other move.\n- Buildings, landscapes and effects can be generated in code, which keeps the download small.\n- The graphics can step down by themselves on slower devices.",
    tags: ["Three.js", "React Three Fiber", "WebSocket", "TypeScript"],
    projects: ["votive", "museum"],
  },
];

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
      { name: "HTML / CSS", icon: SiHtml5, color: "#E34F26" },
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
      { name: "Oracle Cloud", icon: GrOracle, color: "#F80000" },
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
/** One thing followed through the system, a step at a time. */
export interface ArchFlow {
  title: string;
  /** `box` is the label of the box this step happens in. */
  steps: { box: string; text: string }[];
}
export interface ArchDecision {
  choice: string;
  why: string;
  /** What it costs: every choice gives something up. */
  cost: string;
}
export interface Architecture {
  summary?: string;
  layers: ArchLayer[];
  flow?: ArchFlow;
  decisions?: ArchDecision[];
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
  /** The month work began, as YYYYMM — used when visitors sort by date. */
  dateValue: number;
  /** Highlighted as a recommended pick (shows a star on the card). */
  featured?: boolean;
  role: string;
  oneLiner: string;
  /** What it is, in the words people search for. Follows the title in search results. */
  searchTitle?: string;
  /** What it is and who made it, in a paragraph that makes sense on its own, so that it can be quoted. */
  inShort?: string;
  /** When the CMS last changed it (ISO). */
  updatedAt?: string;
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
  /** The text on the repo button ("View source" by default), or a note when there is no public repo. */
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
    categories: ["AI & Data", "Course"],
    period: "Jun – Sep 2026",
    dateValue: 202606,
    featured: true,
    role: "MSc Dissertation · University of Birmingham",
    oneLiner: "A controlled study of feedback strategies in multi-agent LLM code repair.",
    searchTitle: "multi-agent LLM code repair",
    inShort:
      "This is Tony Kang's MSc dissertation at the University of Birmingham. It asks whether an AI coding agent repairs more bugs when it works out the root cause first, compared with simply seeing the error or trying again. Over 6,810 runs on two benchmarks and two Llama models, showing the model its error nearly doubled the repair rate. Adding a separate diagnosis gave no reliable gain.",
    tags: ["Python", "LangGraph", "LLM evaluation", "Statistics", "pytest"],
    metric: "Feedback ~2× repair rate · 6,810 runs",
    image: "/images/projects/rca/repair-rate.png",
    repo: "https://github.com/Ynot1996/wxk535",
    repoNote: "Dissertation and code",
    story: {
      background:
        "AI coding agents often diagnose a bug before fixing it. Few studies ask whether that beats simply trying again.",
      challenge:
        "Change only the feedback step and keep everything else equal: same model, same pipeline, same number of calls.",
      approach:
        "- Compared five strategies, from plain retries to a separate analyst agent.\n- 6,810 runs in LangGraph, on two benchmarks and two Llama models.\n- Found a fault in one benchmark's scorer, rebuilt it and validated the fix.",
      outcome:
        "Showing the model its error nearly doubled the repair rate, from 26% to 51%. Adding a diagnosis on top gave no reliable gain, and plain retries were the cheapest.",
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
    categories: ["AI & Data", "Hackathon", "Team"],
    period: "Jun 2026",
    dateValue: 202606,
    featured: true,
    role: "Team · UKFIN+ Hackathon",
    oneLiner: "An early-warning dashboard that finds patterns of harm in 130,000+ consumer finance complaints.",
    searchTitle: "AI early warning for consumer finance complaints",
    inShort:
      "ReguLens is an AI dashboard that helps financial regulators, such as the FCA, spot consumer harm early. It groups 130,217 consumer finance complaints into 41 patterns and ranks them by frequency, severity and growth. Tony Kang built it with a team at the UKFIN+ hackathon, where the judges recognised it.",
    tags: ["Python", "FastAPI", "React", "NLP", "LLM"],
    metric: "130,000+ complaints · recognised by the judges",
    image: "/images/projects/regulens-cover.jpg",
    repo: "https://github.com/Ynot1996/ukfin-london",
    live: "https://ukfin-london.vercel.app",
    story: {
      background:
        "Regulators receive huge numbers of complaints. Spotting a pattern across them by hand is slow.",
      challenge:
        "Read the whole set, group the recurring problems, and say what to act on first.",
      approach:
        "- An LLM classifies the complaints, and clustering (TF-IDF, KMeans) groups them into patterns.\n- Each pattern is scored on frequency, severity and growth.\n- A FastAPI service feeds a React dashboard with a ranked queue.",
      outcome:
        "Recognised by the judges at the UKFIN+ hackathon. 130,217 complaints became 41 patterns to review.",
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
      flow: {
        title: "Follow one complaint",
        steps: [
          { box: "Ingestion", text: "It arrives with 130,000 others." },
          { box: "NLP / LLM Clustering", text: "It's classified, then grouped with complaints like it." },
          { box: "Severity Ranking", text: "The group is scored: how many, how serious, how fast it's growing." },
          { box: "FastAPI", text: "High scores go to the front of the queue." },
          { box: "React Dashboard", text: "A supervisor sees the pattern first, and can open the cases behind it." },
        ],
      },
      decisions: [
        {
          choice: "Clustering, not a trained classifier",
          why: "There was no labelled data saying which complaints matter.",
          cost: "The groups still need a person to judge them.",
        },
        {
          choice: "An open scoring formula",
          why: "A regulator has to be able to explain why something came first.",
          cost: "Someone has to choose the weights.",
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
    oneLiner: "Predicts UK house prices from 913,320 HM Land Registry records.",
    searchTitle: "machine learning on UK house prices",
    inShort:
      "The Birmingham House Price Predictor estimates UK house prices with machine learning, trained on 913,320 HM Land Registry records. A Random Forest that knows the average price for each postcode area and property type reaches an R² of 0.46, up from below zero for the first model. It is a personal project by Tony Kang.",
    tags: ["Python", "scikit-learn", "Pandas", "Random Forest"],
    metric: "913,320 records · R² 0.46",
    image: "/images/projects/house-price-bournville.jpg",
    repo: "https://github.com/Ynot1996/Birmingham-House-Price-Predictor",
    story: {
      background:
        "House prices are noisy and depend heavily on location. I wanted to see how far a classic model could go.",
      challenge:
        "The first model was worse than guessing the average price.",
      approach:
        "- Added the average price for each postcode area and property type.\n- Removed the month, which was biasing the model.\n- Tuned a Random Forest to limit overfitting.",
      outcome:
        "R² went from below zero to 0.46. Better features helped more than a bigger model.",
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
      flow: {
        title: "Follow one sale",
        steps: [
          { box: "HM Land Registry", text: "A house sale is recorded." },
          { box: "Cleaning", text: "Broken and extreme records are removed." },
          { box: "Target Encoding", text: "It gets the average price for its area and type." },
          { box: "Random Forest", text: "The model learns from it." },
          { box: "R² = 0.4624", text: "Predictions are compared with real prices." },
        ],
      },
      decisions: [
        {
          choice: "Better features before a bigger model",
          why: "That is where most of the error came from.",
          cost: "The area average is only as good as the sales in it.",
        },
      ],
    },
  },
  /* ----------------------------- Hackathon ----------------------------- */
  {
    slug: "eduinvest",
    title: "EduInvest",
    categories: ["Hackathon", "Team"],
    period: "Mar 2026",
    dateValue: 202603,
    role: "Team · FrontierTechX Hackathon",
    award: "🏆 1st Prize · FrontierTechX",
    oneLiner: "Income share agreements for students, held in smart contracts on Solana.",
    searchTitle: "income share agreements on Solana",
    inShort:
      "EduInvest lets investors fund a student in return for a share of future income, an arrangement known as an income share agreement. Smart contracts on Solana hold the money and release it by rule, and the repayment terms are locked once both sides agree. Tony Kang built it with a team, and it won 1st prize at the FrontierTechX hackathon.",
    tags: ["Solana", "Smart Contracts", "Web3", "React", "FinTech"],
    metric: "🏆 1st Prize",
    image: "/images/projects/eduinvest.jpeg",
    imageFit: "contain",
    repo: "https://github.com/Ynot1996/hackathon_project_ISA",
    story: {
      background:
        "Students can fund their studies by promising a share of future income, but both sides have to trust the terms.",
      challenge:
        "Within a hackathon, build a system where nobody can quietly change the terms or touch the money in escrow.",
      approach:
        "- Smart contracts on Solana hold the money and release it by rule.\n- Repayment terms are locked once both sides agree.\n- A React app connects students and investors.",
      outcome:
        "Won 1st prize at FrontierTechX.",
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
      flow: {
        title: "Follow one agreement",
        steps: [
          { box: "React dApp", text: "A student and an investor agree on terms." },
          { box: "Wallet", text: "Both sign with their own wallet." },
          { box: "Repayment Terms", text: "The terms are locked on the blockchain." },
          { box: "Escrow Contract", text: "The money is held, and released only by the rules." },
          { box: "Solana Ledger", text: "Anyone can check every step." },
        ],
      },
      decisions: [
        {
          choice: "Terms live on the blockchain",
          why: "Neither side can change them later.",
          cost: "A mistake can't be quietly corrected either.",
        },
      ],
    },
  },
  {
    slug: "logistics-brochure-extractor",
    title: "Logistics Brochure Extractor",
    categories: ["AI & Data", "Full-stack"],
    period: "Nov – Dec 2026",
    dateValue: 202611,
    role: "Solo build",
    oneLiner: "Turns warehouse sales brochures (PDF) into checked, structured data (CSV).",
    searchTitle: "PDF brochures to checked CSV",
    inShort:
      "The Logistics Brochure Extractor turns warehouse sales brochures in PDF into structured CSV data for property investors. Claude reads each PDF and returns every value with the words it came from, then plain Python checks that the value really is in the document. In a test with deliberate errors it caught all 34 wrong fields. Tony Kang built it alone.",
    tags: ["Python", "Claude API", "Pydantic", "pdfplumber", "SQLite", "Streamlit"],
    metric: "Error-injection test: 34/34 corrupted fields caught",
    image: "/images/projects/logistics-pdf-to-csv.jpg",
    repo: "https://github.com/Ynot1996/logistics-brochure-extractor",
    live: "https://logistics-brochure-extractor-n9em5e6c9es3aoffmes2gx.streamlit.app",
    story: {
      background:
        "Property investors get warehouse brochures as PDFs, each with its own layout, language and units.",
      challenge:
        "An LLM can read any of them, but an investor needs to know which numbers to trust.",
      approach:
        "- Claude reads the PDF, and returns each value with the words it came from.\n- Plain Python checks that every value really is in the PDF.\n- Rules convert units and recalculate the yield from rent and price.\n- An analyst approves each record before it's exported.",
      outcome:
        "In a test with deliberate errors, all 34 wrong fields were caught. 37 tests run on every push.",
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
      flow: {
        title: "Follow one rent figure",
        steps: [
          { box: "PDF brochures", text: "The brochure says “£2,277,870 per annum”." },
          { box: "pdfplumber", text: "The text is read page by page." },
          { box: "Claude", text: "The LLM picks out the rent, and quotes the words it used." },
          { box: "Source grounding", text: "Code confirms the quote is really in the PDF." },
          { box: "Business rules", text: "The yield is recalculated from rent and price, and has to match." },
          { box: "Streamlit worksheet", text: "An analyst approves it, and it's exported as CSV." },
        ],
      },
      decisions: [
        {
          choice: "The LLM extracts, code verifies",
          why: "The same input always gets the same check.",
          cost: "An unusual but correct value has to be approved by hand.",
        },
        {
          choice: "The demo runs without an API key",
          why: "Anyone can try it for free.",
          cost: "The rule-based mode understands fewer layouts.",
        },
      ],
    },
  },
  {
    slug: "life200",
    title: "Life200",
    categories: ["AI & Data", "Full-stack"],
    period: "Oct 2026 – now",
    dateValue: 202610,
    featured: true,
    role: "Solo build · live",
    oneLiner: "A job search app for international applicants: junior roles in four countries, filtered by visa rules.",
    searchTitle: "junior jobs abroad, filtered by visa rules",
    inShort:
      "Life200 is a job search app for people looking for junior jobs abroad. It lists roles in the UK, Singapore, Japan and Taiwan, tags them by each country's visa rules, and checks UK employers against the official register of visa sponsors. It also drafts a CV and cover letter for each job, and flags any number, email or link that isn't in your profile. Tony Kang built it alone.",
    tags: ["Python", "Streamlit", "PostgreSQL", "SQLAlchemy", "scikit-learn", "Gemini API"],
    metric: "2,700+ junior jobs · 4 markets · fact-checked AI drafts",
    image: "/images/projects/life200-cover.jpg",
    repo: "https://github.com/Ynot1996/life200",
    live: "https://life200.streamlit.app",
    story: {
      background:
        "Applying abroad means checking every advert for visa rules, rewriting the same CV, and losing track of where each application stands.",
      challenge:
        "Every country has different rules, and an LLM that helps you write can invent experience you don't have.",
      approach:
        "- Collects junior jobs daily from three job APIs and about 130 employers' own careers boards.\n- Tags each job by visa rules, and matches UK employers to the 143,000-entry sponsor register.\n- Ranks jobs against your profile, and drafts a CV and cover letter for each.\n- Flags any number, email or link in a draft that isn't in your profile.",
      outcome:
        "Live, with over 2,700 junior jobs listed. Anyone can search, and more than 250 tests run on every pull request.",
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
      flow: {
        title: "Follow one job advert",
        steps: [
          { box: "Job sources", text: "A daily job reads the job APIs and employers' careers boards." },
          { box: "Tagging + market rules", text: "Rules tag the advert by type, level, language and visa, and keep the reason." },
          { box: "Employer matching", text: "The employer's name is checked against the UK sponsor register." },
          { box: "PostgreSQL · Neon", text: "The job is stored, and anyone searching can find it." },
          { box: "CV + cover letter", text: "Signed in, you get a CV and cover letter drafted for it." },
          { box: "Fact check", text: "Anything your profile doesn't back up is flagged before you send it." },
        ],
      },
      decisions: [
        {
          choice: "Rules decide visa eligibility, not an LLM",
          why: "Every tag can show its reason, and the same advert always gets the same answer.",
          cost: "New wording in adverts needs a new rule.",
        },
        {
          choice: "The fact check is plain code",
          why: "A model shouldn't be the one checking its own writing.",
          cost: "It catches numbers, emails and links, not a wrong claim in words.",
        },
      ],
    },
  },

  /* -------------------------- Full-stack & Side ------------------------ */
  {
    slug: "votive",
    title: "Votive",
    categories: ["Game", "Full-stack"],
    period: "Oct 2026 – now",
    dateValue: 202610,
    featured: true,
    role: "Solo build · live",
    oneLiner: "My online game: a small 3D town in the browser where people skate, cook, play pool and leave letters for strangers.",
    searchTitle: "free online 3D town game in your browser",
    inShort:
      "Votive, also called Votive Town, is a free multiplayer game that opens in the browser, with nothing to download. It is a cozy 3D town where people from different countries meet without needing a shared language: they skate, cook, play pool and leave each other letters. It is a solo project by Tony Kang.",
    tags: ["TypeScript", "React Three Fiber", "Three.js", "Node.js", "WebSocket", "SQLite", "Stripe"],
    metric: "Live multiplayer · 1,400+ automated tests · deploys on every push",
    image: "/images/projects/votive-friends.jpg",
    heroPosition: "center 88%", // the faces, with the name tags above the title
    repoNote: "The code is private",
    metricsRepo: "https://github.com/Ynot1996/votive",
    live: "https://votivetown.com/play",
    story: {
      background:
        "It started as one cathedral where you queue at the door and light a candle. It is now a small online town for people who'd rather not be alone: a street of shops, a frozen lake, a museum, an opera house, Chinatown and a riverside with a great wheel.",
      challenge:
        "Strangers have to feel at ease with each other in one live 3D world, on a phone as well as on a computer.",
      approach:
        "- One Node server runs the shared world over WebSockets. It decides prices, candles and games, so a browser can only ask.\n- Strangers don't need a shared language: they pick ready sentences, each shown in the reader's own. A drink left on a table brings a letter to whoever takes it.\n- Nobody has to wait for company. Ember, the town's guide, plays pool, chess and ice games with whoever is alone.\n- The scenery is generated in code and merged. On phones that took the opening view from about 2 million triangles to 0.59 million, and packing the shapes smaller later cut the page's own memory from 216 to 115 MB.\n- It has its own analytics, which show where newcomers stop and what to change next.",
      outcome:
        "Live at votivetown.com, with a gathering every evening, the game in six languages and its site in eight. Every push is type-checked and runs 1,400+ tests, and is deployed only if they all pass.",
    },
    architecture: {
      summary: "A React Three Fiber client talks to one Node/TypeScript server: WebSockets for everything that happens in the town, HTTP for sign-in and payments. The server keeps its state in SQLite. Every push is tested, then deployed automatically.",
      layers: [
        {
          title: "Client",
          nodes: [
            { label: "React Three Fiber", sub: "town · people · phone joystick" },
            { label: "Web Audio", sub: "synthesised sound and music" },
          ],
        },
        {
          title: "Shared",
          nodes: [
            { label: "shared/", sub: "map · menus · rules · message types" },
          ],
        },
        {
          title: "Transport",
          nodes: [
            { label: "WebSocket", sub: "movement · greetings · games" },
            { label: "HTTP /api", sub: "sign-in · checkout" },
          ],
        },
        {
          title: "Server · Node/TS",
          nodes: [
            { label: "World", sub: "who is where · what they hold · letters" },
            { label: "Games", sub: "kitchen · pool · board games · ice games" },
            { label: "Ember", sub: "plays with whoever is alone" },
            { label: "Accounts", sub: "sign-in · Stripe Checkout" },
            { label: "Analytics", sub: "visits · first steps · events" },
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
            { label: "GitHub Actions", sub: "test · deploy on push" },
          ],
        },
      ],
      flow: {
        title: "Follow a hot chocolate to a stranger",
        steps: [
          { box: "React Three Fiber", text: "You put your drink on a table and write a line to go with it." },
          { box: "WebSocket", text: "Both go to the server as a request." },
          { box: "World", text: "The server checks that you are at the table, turns away rude words and links, and shows everyone the cup." },
          { box: "SQLite", text: "It is saved, so it can wait for days after you leave. Whoever takes it opens your letter." },
          { box: "Ember", text: "If nobody has taken it after five days, Ember keeps the letter for a newcomer." },
        ],
      },
      decisions: [
        {
          choice: "The server decides, the browser asks",
          why: "A changed browser can't set its own price or win its own game.",
          cost: "Everything depends on one server being up.",
        },
        {
          choice: "One server and one SQLite file",
          why: "Simple and cheap to run, and enough for one town.",
          cost: "Spreading it over several machines would need a different database.",
        },
        {
          choice: "The town is split into parts, each with its own switch",
          why: "When one breaks, it can be closed by itself while the rest of the town stays open.",
          cost: "Each part has to work with others closed.",
        },
      ],
    },
  },
  {
    slug: "mypocket",
    title: "MyPocket",
    categories: ["Full-stack"],
    period: "Mar – Sep 2025",
    dateValue: 202503,
    role: "Solo build · 900-hour programme",
    oneLiner: "A personal finance system: one .NET API behind both a web app and a mobile app.",
    searchTitle: "personal finance app in .NET MAUI and ASP.NET Core",
    inShort:
      "MyPocket is a personal finance system for tracking transactions, budgets and savings goals. One ASP.NET Core API serves both a web app and a .NET MAUI mobile app. Tony Kang built it alone, as the capstone of a 900-hour full-stack programme run by Taiwan's Ministry of Labor.",
    tags: ["C#", ".NET MAUI", "ASP.NET Core", "EF Core", "Azure"],
    metric: "Solo build · web + mobile from one API",
    image: "/images/projects/mypocket-home.jpg",
    heroPosition: "center 22%",
    repo: "https://github.com/Ynot1996/MyPocketSystem",
    live: "https://mypocket-web-app.azurewebsites.net",
    story: {
      background:
        "The capstone of a 900-hour full-stack programme run by Taiwan's Ministry of Labor.",
      challenge:
        "Serve web and mobile from one backend, keep the accounts consistent, and control who can do what.",
      approach:
        "- One ASP.NET Core API behind a web app and a .NET MAUI mobile app.\n- Transactions, budgets and savings goals share one data model.\n- Three access levels, BCrypt-hashed passwords and an admin panel.",
      outcome:
        "Built single-handedly, and live on Azure. GitHub Actions tests every pull request and deploys the main branch.",
    },
    architecture: {
      summary: "One ASP.NET Core API serves a web and a mobile client. GitHub Actions tests it and deploys to Azure.",
      layers: [
        {
          title: "Clients",
          nodes: [
            { label: "Web App" },
            { label: "Mobile App", sub: ".NET MAUI" },
          ],
        },
        {
          title: "API",
          nodes: [
            { label: "ASP.NET Core", sub: "RESTful · RBAC" },
          ],
        },
        {
          title: "Services",
          nodes: [
            { label: "Accounting", sub: "transactions · budgets · goals" },
            { label: "Auth / Tiers", sub: "BCrypt" },
            { label: "Admin Panel", sub: "users · subscriptions" },
          ],
        },
        {
          title: "Data",
          nodes: [
            { label: "Azure SQL", sub: "Entity Framework Core" },
          ],
        },
        {
          title: "DevOps",
          nodes: [
            { label: "GitHub Actions", sub: "test · publish" },
            { label: "Azure App Service" },
          ],
        },
      ],
      flow: {
        title: "Follow one expense",
        steps: [
          { box: "Mobile App", text: "You add it on your phone." },
          { box: "ASP.NET Core", text: "The API checks who you are and what your plan allows." },
          { box: "Accounting", text: "It's recorded, and counted against your budget." },
          { box: "Azure SQL", text: "It's saved." },
          { box: "Web App", text: "It's there when you open the website." },
        ],
      },
      decisions: [
        {
          choice: "One API for both apps",
          why: "The rules are written once, so web and mobile always agree.",
          cost: "A change to the API has to suit both.",
        },
      ],
    },
  },
  {
    slug: "museum",
    title: "A Building to Walk Through",
    categories: ["Full-stack"],
    period: "Nov 2026 – now",
    dateValue: 202611,
    role: "Solo build · 3D web",
    oneLiner: "My projects as a 3D museum in the browser: take the tour, or walk around freely.",
    searchTitle: "3D portfolio museum in Three.js",
    inShort:
      "A Building to Walk Through is a 3D portfolio website: a museum you can walk around in the browser, where each painting stands for one of Tony Kang's software projects. It is made with Three.js and React Three Fiber. Code generates the building, the landscape and the paintings, so no 3D models are downloaded.",
    tags: ["TypeScript", "React", "Three.js", "React Three Fiber", "WebGL", "GLSL"],
    metric: "7 works · guided tour or free walking · no downloaded 3D models",
    image: "/images/projects/museum-pool.jpg",
    repo: "https://github.com/Ynot1996/portfolio-v3",
    live: "https://tony-kang-museum.vercel.app",
    story: {
      background:
        "A portfolio is usually a list. I wanted people to walk past the work, the way you would in a gallery.",
      challenge:
        "Make it calm and real without making anyone dizzy, and keep it smooth on a laptop and a phone.",
      approach:
        "- About 5,000 lines of TypeScript generate the building, landscape and paintings. No 3D models or textures are downloaded.\n- Walking and turning speeds are capped, so the tour never lurches.\n- The pool really reflects the museum: the scene is drawn a second time.\n- Effects step down by themselves when the frame rate drops.",
      outcome:
        "Seven projects on show, with a guided tour, free walking, live Cotswolds weather and four seasons.",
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
      flow: {
        title: "Follow one scroll",
        steps: [
          { box: "Lenis", text: "You scroll. That sets where the visitor should be." },
          { box: "Tour route", text: "The camera moves there, no faster than a walk." },
          { box: "React Three Fiber", text: "The scene is drawn from the new spot." },
          { box: "GLSL shaders", text: "The pool gets its reflection." },
          { box: "Postprocessing", text: "Shadows, glow and colour finish the picture." },
          { box: "Adaptive quality", text: "If that took too long, the next frames do less." },
        ],
      },
      decisions: [
        {
          choice: "Everything is generated in code",
          why: "Nothing to download or license, and it can all change with the season.",
          cost: "Every object has to be written by hand.",
        },
        {
          choice: "No physics engine",
          why: "The boxes that draw the walls can also stop you.",
          cost: "Only simple shapes work well.",
        },
      ],
    },
  },
  {
    slug: "portfolio-cms",
    title: "Portfolio & CMS",
    categories: ["Full-stack"],
    period: "Jun 2026 – now",
    dateValue: 202606,
    role: "Solo build",
    oneLiner: "This site: a fast Next.js portfolio I can edit in place, backed by a headless CMS.",
    searchTitle: "Next.js site edited in place, with Payload CMS",
    inShort:
      "This is the website you are reading: a Next.js portfolio whose owner can log in and edit any text directly on the page. Content lives in Payload CMS on PostgreSQL, visitors get fast static pages, and a built-in copy takes over if the CMS is down. Tony Kang built both the site and the CMS.",
    tags: ["Next.js", "TypeScript", "Payload CMS", "PostgreSQL", "Tailwind CSS", "Vercel"],
    metric: "Edits go live on save, while visitors still get static pages",
    image: "/images/projects/portfolio-journey.jpg",
    repo: "https://github.com/Ynot1996/portfolio_v2",
    story: {
      background:
        "Fixing a typo used to mean a code change, a pull request and a deployment.",
      challenge:
        "Make everything editable, keep the speed of a static site, and stay up even if the CMS goes down.",
      approach:
        "- Content lives in Payload CMS on PostgreSQL. Visitors get cached, static pages.\n- Once logged in, I click any text on the site to change it.\n- Visitors never download the editor.\n- A save reaches the CMS first, then refreshes the page.",
      outcome:
        "Projects, skills and the journey can be edited on the page with no deployment. If the CMS fails, a built-in copy takes over.",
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
      flow: {
        title: "Follow one edit",
        steps: [
          { box: "Owner", text: "I click a line of text and change it." },
          { box: "Write proxy", text: "The site passes the change on to the CMS." },
          { box: "Payload CMS", text: "The CMS checks who I am, and refuses if the text changed in the meantime." },
          { box: "PostgreSQL", text: "The new text is saved." },
          { box: "Next.js", text: "The cached page is cleared, so the next visitor gets the new one." },
        ],
      },
      decisions: [
        {
          choice: "Cached pages, not live queries",
          why: "Pages load fast, and visitors never wait for the database.",
          cost: "A change made in the CMS itself can take a minute to show.",
        },
        {
          choice: "A copy of the content in the code",
          why: "The site is never blank, even with the CMS down.",
          cost: "The copy has to be kept up to date.",
        },
      ],
    },
  },

  /* ---------------------------- Team & Course -------------------------- */
  {
    slug: "flashlearn",
    title: "FlashLearn",
    categories: ["Team", "Course"],
    period: "Jan – Apr 2026",
    dateValue: 202601,
    role: "Led architecture · team of 5",
    oneLiner: "A platform for learning computer science, built by a five-person Agile team.",
    searchTitle: "web platform for learning computer science",
    inShort:
      "FlashLearn is a web platform for learning the basics of computer science, built with Python and Flask by a team of five at the University of Birmingham. Tony Kang led its architecture, added salted password hashing and session management, and ran the team's GitHub and Trello workflow.",
    tags: ["Python", "Flask", "UML", "Agile", "Security"],
    metric: "5-person Agile · 2 sprints",
    image: "/images/projects/flashlearn.png",
    repo: "https://github.com/Ynot1996/BUS-Group-Project",
    story: {
      background:
        "A University of Birmingham team project to help people learn the basics of computer science.",
      challenge:
        "Keep five people building one coherent, secure design across two sprints.",
      approach:
        "- I led the architecture, with use case, class and sequence diagrams.\n- I added salted password hashing and session management.\n- I ran the team's GitHub and Trello workflow.",
      outcome:
        "A working learning platform, delivered over two sprints.",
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
      flow: {
        title: "Follow one login",
        steps: [
          { box: "Browser UI", text: "You enter your name and password." },
          { box: "Flask App", text: "The app receives the form and looks after your session." },
          { box: "Auth", text: "The password is salted and hashed, then compared. It's never stored as text." },
          { box: "Learning Logic", text: "Your topics and questions are ready." },
        ],
      },
      decisions: [
        {
          choice: "Diagrams before code",
          why: "Five people could build separate parts that fit together.",
          cost: "Less of the first sprint went on features.",
        },
      ],
    },
  },
  {
    slug: "focusedgroup",
    title: "Focused Group",
    categories: ["AI & Data", "Full-stack"],
    period: "Feb 2023 – Nov 2026",
    dateValue: 202302,
    role: "Solo rebuild · from an ITRI capstone",
    oneLiner: "Forecasts the next day's direction and price range for stock indices, with honest backtests.",
    searchTitle: "stock index forecasts with honest backtests",
    inShort:
      "Focused Group forecasts the next day's direction and price range for stock indices, using gradient-boosted trees in Python. Every result comes from a walk-forward backtest, and its accuracy of about 54% is shown openly beside simple baselines. Tony Kang rebuilt it alone from an AI and big data capstone at ITRI, Taiwan's Industrial Technology Research Institute.",
    tags: ["Python", "Flask", "scikit-learn", "Gradient Boosting", "FinTech"],
    metric: "Walk-forward backtested, no cherry-picking",
    image: "/images/projects/focusedgroup-outlook.jpg",
    repo: "https://github.com/Ynot1996/focusedgroup",
    live: "https://focusedgroup.onrender.com",
    story: {
      background:
        "My AI & Big Data capstone at ITRI, later rebuilt on my own. Daily market direction is close to unpredictable, so the point is to be honest about it.",
      challenge:
        "Forecast without fooling myself: no peeking at future data, and no picking the best-looking results.",
      approach:
        "- Gradient-boosted trees predict the direction, plus an 80% price range.\n- Every result comes from a walk-forward backtest against simple baselines.\n- Models retrain daily. Any ticker you type is trained in about 3–6 seconds.",
      outcome:
        "About 54% accuracy, shown openly beside the alternatives, in English and Chinese.",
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
      flow: {
        title: "Follow one forecast",
        steps: [
          { box: "Yahoo Finance OHLCV", text: "Each day's prices are downloaded." },
          { box: "19 leakage-safe features", text: "They become 19 signals that never look ahead." },
          { box: "GBDT + quantiles", text: "The model estimates the direction and a likely range." },
          { box: "Walk-forward backtest", text: "It's scored only on days it hasn't seen." },
          { box: "JSON artifacts", text: "The result is saved as a small file." },
          { box: "Dashboard", text: "The page reads the file, so it opens at once." },
        ],
      },
      decisions: [
        {
          choice: "Boosted trees instead of the original LSTM",
          why: "Simpler, faster and no worse.",
          cost: "A neural network might suit much more data better.",
        },
        {
          choice: "Train ahead, then read a file",
          why: "Index forecasts load instantly.",
          cost: "They're as fresh as the last daily run.",
        },
      ],
    },
  },
  {
    slug: "ooxx",
    title: "OOXX — Tic-Tac-Toe",
    categories: ["Game"],
    period: "Mar 2025",
    dateValue: 202503,
    role: "Personal side project",
    oneLiner: "Tic-tac-toe for two in the browser, in plain JavaScript.",
    searchTitle: "two-player game in JavaScript",
    inShort:
      "OOXX is a game of tic-tac-toe, or noughts and crosses, for two players in the browser, written in plain JavaScript. It is a small side project by Tony Kang and builds on an original by Marc Frances.",
    tags: ["JavaScript", "CSS", "DOM", "Game"],
    image: "/images/projects/ooxx-game.jpg",
    imageFit: "contain",
    repo: "https://github.com/Ynot1996/ooxx",
    live: "https://ynot1996.github.io/ooxx/",
    story: {
      background:
        "A small project to practise the basics of the front end.",
      challenge:
        "Keep track of turns, and spot every win and draw.",
      approach:
        "- Board and turns in plain JavaScript.\n- A space-themed look in CSS.",
      outcome:
        "A small, playable game. It builds on an original by Marc Frances.",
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
      flow: {
        title: "Follow one move",
        steps: [
          { box: "Board UI", text: "You click a square." },
          { box: "Turn State", text: "The game checks it's free, and whose turn it is." },
          { box: "Win / Draw Check", text: "It looks for three in a row." },
          { box: "DOM Update", text: "The board shows the move." },
        ],
      },
    },
  },
];

// Most important first. The CMS has its own copy of this order (projects.rank).
const ORDER = [
  "votive",
  "multi-agent-code-repair",
  "life200",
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
  {
    label: "Featured projects",
    value: projects.length,
    href: "/#work",
    note: "From a multiplayer town to a study of AI agents. Search them, or sort by date.",
    go: "See the projects",
  },
  {
    label: "1st-prize hackathon",
    value: 1,
    href: "/projects/eduinvest",
    note: "FrontierTechX, March 2026. Our team built EduInvest: student funding held in smart contracts.",
    go: "See EduInvest",
  },
  {
    label: "Bootcamp hours",
    value: 1250,
    suffix: "+",
    href: "/#journey:mypocket",
    note: "350 hours of AI and big data at ITRI, then 900 hours of full-stack with Taiwan's Ministry of Labor.",
    go: "Drive to that stop",
  },
  {
    label: "Public repositories",
    value: 20,
    suffix: "+",
    href: "https://github.com/Ynot1996?tab=repositories",
    note: "Nearly everything on this site is open source, so you can read how it was built.",
    go: "Open GitHub",
  },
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
    description: "My online game: a small 3D town in the browser where people skate, cook, play pool and leave letters for strangers.",
    kind: "project",
    phase: "London",
    slug: "votive",
  },
  {
    year: "2026",
    period: "Nov 2026 – now",
    title: "3D Museum Portfolio",
    org: "Live",
    description: "My projects as a 3D museum in the browser, with a guided tour and free walking.",
    kind: "project",
    phase: "London",
    slug: "museum",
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
