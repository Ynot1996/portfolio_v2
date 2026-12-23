# Tony Kang — Developer Portfolio

A personal portfolio for **Tony (Wen-Teng) Kang** — a software engineer with a
finance background and an MSc Computer Science (Distinction) from the University
of Birmingham, now based in London. Built as a fast, responsive, dark-editorial single-page site with
full case studies for each project.

🔗 **Live:** [tonykang.vercel.app](https://tonykang.vercel.app)
&nbsp;·&nbsp; 💻 **GitHub:** [@Ynot1996](https://github.com/Ynot1996)
&nbsp;·&nbsp; 💼 **LinkedIn:** [tony-kang-uk](https://www.linkedin.com/in/tony-kang-uk)

---

## Features

- **Dark editorial design** with a light/dark theme toggle (no flash on load)
- **Fully responsive** — mobile-first, with a hamburger drawer and fluid typography
- **Filterable projects** by type (AI & Data · Hackathon · Full-stack & Side · Team & Course)
- **Per-project case studies** at `/projects/[slug]` — background story, role, stack,
  links, and a visual **system-architecture diagram**
- **Career timeline** merging education, work, projects and awards
- Statically generated (SSG) for fast loads and good SEO

## Tech stack

| Area      | Tools                                              |
| --------- | -------------------------------------------------- |
| Framework | [Next.js 14](https://nextjs.org/) (App Router)     |
| Language  | TypeScript                                         |
| Styling   | Tailwind CSS, CSS variables for theming            |
| Animation | Framer Motion                                      |
| Theming   | next-themes                                        |
| Icons     | react-icons                                        |
| Hosting   | Vercel                                             |

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Run the dev server
npm run dev
# open http://localhost:3000

# 3. Production build
npm run build
npm run start
```

Requires Node.js 18.17+ (Node 20 LTS recommended).

## Project structure

```
app/
├─ layout.tsx              # root layout, fonts, ThemeProvider, Nav + Footer
├─ page.tsx                # home (Hero · TechStack · Projects · Timeline · Contact)
├─ data.ts                 # content types + fallback copy of the content
├─ globals.css             # theme tokens (light/.dark) + utilities
├─ components/             # Hero, Projects, ProjectCard, Timeline, ArchitectureDiagram, ...
└─ projects/[slug]/page.tsx # generated case-study page per project
public/images/             # photography (see CREDITS.md)
```

## Editing content

Content lives in a Payload CMS and is read through `CMS_URL`
([`app/lib/content.ts`](app/lib/content.ts)). If the CMS is unset or unreachable,
the site falls back to the copy in [`app/data.ts`](app/data.ts).

There are two ways to edit, both with the CMS admin account:

- **On the page** — log in at `/edit` (or click the © line in the footer), then click
  any outlined text. Buttons next to projects, technologies and milestones add, delete,
  or open all their details.
- **In the admin** — `/admin`.

How it works:

- Elements that show CMS content carry a `data-edit` ref
  ([`app/lib/editRef.ts`](app/lib/editRef.ts)). The editor itself
  ([`app/components/edit`](app/components/edit)) is a separate chunk, loaded only on a
  browser that has logged in at `/edit`. Visitors get the same static pages as before.
- Writes to `/api/*` pass through [`app/cms-write`](app/cms-write), which forwards them
  to the CMS and clears the page cache once the CMS accepts the change, so it shows at
  once. The CMS does all authentication. Changes made on the CMS's own domain skip this
  and appear after the 60-second refresh.
- To make a new CMS field editable, add it to
  [`schema.ts`](app/components/edit/schema.ts) and put `editAttr(...)` on the element
  that shows it.

Projects follow the **Position** set in the CMS. Visitors can switch to newest or oldest first.

**Articles** (`/writing`) are Markdown in the CMS. A new one is a draft: `/drafts/<id>` shows
it to the owner only, and ticking Published under Details makes it public. The Writing link
appears in the menu once something is published.

Section headings, the hero numbers and the contact page text are still in the code.

## Being found

- Every page has its own title, description, canonical address and share picture.
  A project's title says what it is ("Life200: job search app for international
  applicants"), taken from the start of its one-liner, so begin one-liners with that
  ([`app/lib/search.ts`](app/lib/search.ts)).
- Structured data tells search engines who Tony is and what each project and article is.
- `/sitemap.xml` and `/robots.txt` follow the CMS: a new project is listed by itself.
- Searches that lead here are in [Google Search Console](https://search.google.com/search-console).
  It knows the site by the code under `verification` in [`app/layout.tsx`](app/layout.tsx).

## Visits

The homepage total (shown from 500 visits, see `app/lib/site.ts`) and the visit numbers in
`/dashboard` come from the CMS (`portfolio-cms`, `src/visits.ts`). Visitors get no cookies. A
visit is shown as a person's once they move the mouse, scroll, tap or type, which robots
don't. The rest is kept too, and shown with "Include robots" ticked in `/dashboard`. A
browser that has logged in at `/edit` or `/admin` is marked as the owner's and not counted,
even after logging out. `/dashboard` opens with the same login as `/edit`;
`DASHBOARD_PASSWORD` still works but shows only the GitHub numbers.

## Live project metrics

The homepage **Project reach** section pulls live numbers from the GitHub REST
API ([`app/lib/metrics.ts`](app/lib/metrics.ts)), server-side and cached for an
hour (ISR):

- **Stars / forks** — public, no auth required.
- **14-day traffic (views + unique visitors)** — needs a token with push access.
  Set `GITHUB_TOKEN` (a classic PAT with the `repo` scope) in `.env.local`
  locally, or as a Vercel env var in production. See [`.env.example`](.env.example).

Without a token the section still renders (stars/forks are live) and shows a hint.
Repos are read from each project's `repo` field in `app/data.ts`, so the metrics
track whatever projects you list — no extra wiring.

## Deploy to Vercel

This is a standard Next.js app and deploys to Vercel with **zero configuration**.

1. Push the repo to GitHub (already done).
2. Go to [vercel.com/new](https://vercel.com/new) and **Import** the
   `Ynot1996/portfolio_v2` repository.
3. Vercel auto-detects **Next.js** — keep the defaults (Build: `next build`,
   Output: `.next`). Optionally add `GITHUB_TOKEN` to light up traffic metrics
   (see above); the app builds and runs fine without it.
4. Click **Deploy**. Every push to the production branch redeploys automatically,
   and each pull request gets its own preview URL.

> Tip: after the first deploy, paste your `*.vercel.app` URL into the **Live** link
> at the top of this README.

## Credits & licence

Photography is from [Unsplash](https://unsplash.com) under the Unsplash License
(see [`public/images/CREDITS.md`](public/images/CREDITS.md)). Code is released for
personal/portfolio use.
