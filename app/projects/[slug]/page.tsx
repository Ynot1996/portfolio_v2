import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  FiArrowLeft,
  FiArrowRight,
  FiGithub,
  FiExternalLink,
  FiAward,
  FiPlay,
} from "react-icons/fi";
import { FaInstagram, FaTiktok, FaXTwitter, FaYoutube } from "react-icons/fa6";
import { getArticlesOrNone } from "../../lib/articles";
import { getContent, getCrowd, PLACEHOLDER_IMAGE } from "../../lib/content";
import { ACCOUNTS, SHARE_IMAGE } from "../../lib/site";
import { projectData, projectDescription, projectTitle } from "../../lib/search";
import { editAttr } from "../../lib/editRef";
import { EditSlot } from "../../components/edit/bridge";
import ArchitectureDiagram from "../../components/ArchitectureDiagram";
import Footer from "../../components/Footer";
import StructuredData from "../../components/StructuredData";

// New projects added in the CMS render on demand; all pages refresh every minute.
export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  const { projects } = await getContent();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const { projects } = await getContent();
  const project = projects.find((p) => p.slug === params.slug);
  if (!project) return { title: "Project not found" };
  const title = `${projectTitle(project)} — Tony Kang`;
  const description = projectDescription(project);
  // share cards are wide: tall screenshots ("contain") would be cut to a strip
  const ownImage = project.image !== PLACEHOLDER_IMAGE && project.imageFit !== "contain";
  return {
    title,
    description,
    openGraph: {
      title,
      description: project.oneLiner,
      type: "article",
      locale: "en_GB",
      images: [ownImage ? { url: project.image, alt: project.title } : SHARE_IMAGE],
    },
  };
}

const accountIcons: Record<string, typeof FaYoutube> = { YouTube: FaYoutube, TikTok: FaTiktok, Instagram: FaInstagram, X: FaXTwitter };

const storyOrder = [
  { key: "background", label: "Background" },
  { key: "challenge", label: "The challenge" },
  { key: "approach", label: "Approach" },
  { key: "outcome", label: "Outcome" },
] as const;

/** Plain text, where lines starting with "- " become a list. */
function Story({ text, ...edit }: { text: string }) {
  const lines = (text ?? "").split("\n").filter((l) => l.trim());
  const item = (l: string) => l.startsWith("- ");
  if (!lines.some(item)) {
    return (
      <p {...edit} className="mt-3 whitespace-pre-line leading-relaxed text-ink/80">
        {text}
      </p>
    );
  }
  return (
    <div {...edit} className="mt-3 leading-relaxed text-ink/80">
      {lines.filter((l) => !item(l)).map((l) => (
        <p key={l} className="mb-2">{l}</p>
      ))}
      <ul className="grid gap-2">
        {lines.filter(item).map((l) => (
          <li key={l} className="relative pl-5 before:absolute before:left-0 before:top-[0.65em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-accent">
            {l.slice(2)}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function ProjectPage({ params }: { params: { slug: string } }) {
  const [{ projects }, articles] = await Promise.all([getContent(), getArticlesOrNone()]);
  const about = articles.filter((a) => a.project === params.slug);
  const project = projects.find((p) => p.slug === params.slug);
  if (!project) notFound();

  const index = projects.findIndex((p) => p.slug === project.slug);
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];

  const hasRepo = Boolean(project.repo);
  const game = project.slug === "votive" ? project.live : undefined;
  const crowd = game ? await getCrowd(projects) : null;
  const edit = (path: string) => editAttr("projects", project.id, path);

  return (
    <main>
      <StructuredData data={projectData(project)} />
      {/* header */}
      <section className="relative">
        <div className="absolute inset-0">
          <Image
            src={project.image}
            alt={project.title}
            fill
            priority
            sizes="100vw"
            style={project.heroPosition ? { objectPosition: project.heroPosition } : undefined}
            className={
              project.imageFit === "contain"
                ? "object-cover object-top"
                : "object-cover"
            }
          />
          <div className="absolute inset-0 bg-black/60" />
          {/* darker behind the title, so words in the picture don't compete with it */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/30 to-black/40" />
        </div>

        <div className="relative mx-auto max-w-content px-5 pb-12 pt-28 sm:px-8 sm:pb-16 sm:pt-36">
          <Link
            href="/#work"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-white/80 outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-accent"
          >
            <FiArrowLeft className="h-4 w-4" aria-hidden /> All projects
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span {...edit("categories")} className="flex flex-wrap gap-3">
              {project.categories.map((c) => (
                <span
                  key={c}
                  className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 font-mono text-[11px] text-white backdrop-blur-sm"
                >
                  {c}
                </span>
              ))}
            </span>
            {project.award && (
              <span
                {...edit("award")}
                className="inline-flex items-center gap-1 rounded-full bg-up px-3 py-1 text-[11px] font-semibold text-black"
              >
                <FiAward className="h-3.5 w-3.5" aria-hidden /> {project.award}
              </span>
            )}
          </div>

          <h1 {...edit("title")} className="display-fluid-sm mt-4 max-w-3xl font-serif font-light text-white">
            {project.title}
          </h1>
          <p {...edit("oneLiner")} className="mt-4 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
            {project.oneLiner}
          </p>
          {game && (
            <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-5">
              <a
                href={game}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-accent"
              >
                <FiPlay className="h-4 w-4 fill-current" aria-hidden /> Play free in your browser
              </a>
              {crowd && (
                <dl className="flex gap-6 text-white sm:gap-8">
                  {[
                    { value: crowd.visitors, label: "people have come" },
                    { value: crowd.countries, label: "countries and regions" },
                    { value: crowd.residents, label: "live in the town" },
                  ].map((n) => (
                    <div key={n.label} className="flex flex-col-reverse justify-end">
                      <dt className="mt-0.5 text-xs text-white/70">{n.label}</dt>
                      <dd className="font-mono text-2xl font-semibold tabular-nums">{n.value.toLocaleString("en-GB")}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          )}
        </div>
      </section>

      {/* body */}
      <section className="mx-auto max-w-content px-5 py-14 sm:px-8 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
          {/* meta sidebar */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <dl
              data-empty={project.period || project.role || project.metric || project.tags.length ? undefined : ""}
              className="grid gap-5 rounded-2xl border border-line bg-panel p-6"
            >
              <div data-empty={project.period ? undefined : ""}>
                <dt className="font-mono text-[11px] uppercase tracking-wide text-muted">Timeline</dt>
                <dd {...edit("period")} className="mt-1 text-sm font-medium text-ink">{project.period}</dd>
              </div>
              <div data-empty={project.role ? undefined : ""}>
                <dt className="font-mono text-[11px] uppercase tracking-wide text-muted">Role</dt>
                <dd {...edit("role")} className="mt-1 text-sm font-medium text-ink">{project.role}</dd>
              </div>
              <div data-empty={project.metric ? undefined : ""}>
                <dt className="font-mono text-[11px] uppercase tracking-wide text-muted">Highlight</dt>
                <dd {...edit("metric")} className="mt-1 text-sm font-medium text-accent">{project.metric}</dd>
              </div>
              <div data-empty={project.tags.length ? undefined : ""}>
                <dt className="font-mono text-[11px] uppercase tracking-wide text-muted">Stack</dt>
                <dd {...edit("tags")} className="mt-2 flex flex-wrap gap-2">
                  {project.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-panel2 px-2.5 py-1 font-mono text-[10px] text-muted"
                    >
                      {t}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-col gap-2">
              {hasRepo ? (
                <a
                  href={project.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-ink px-4 py-3 text-sm font-medium text-bg outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <FiGithub className="h-4 w-4" aria-hidden /> {project.repoNote ?? "View source"}
                </a>
              ) : (
                <span
                  {...edit("repoNote")}
                  className="rounded-xl border border-dashed border-line px-4 py-3 text-center text-xs text-muted"
                >
                  {project.repoNote ?? "Repository link coming soon"}
                </span>
              )}
              {project.live && (
                <a
                  href={project.live}
                  target="_blank"
                  rel="noopener" // the app may know its visitor came from here
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-panel px-4 py-3 text-sm font-medium text-ink outline-none transition-colors hover:border-accent/40 focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <FiExternalLink className="h-4 w-4" aria-hidden /> Live demo
                </a>
              )}
              {ACCOUNTS[project.slug] && (
                <div className="rounded-xl border border-line bg-panel px-4 py-3">
                  <p className="text-xs text-muted">Follow {project.title}</p>
                  <ul className="-mx-2 mt-1 flex">
                    {ACCOUNTS[project.slug].map(({ name, url }) => {
                      const Icon = accountIcons[name];
                      return (
                        <li key={name}>
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener"
                            aria-label={`${project.title} on ${name}`}
                            title={name}
                            className="grid h-11 w-11 place-items-center rounded-lg text-muted outline-none transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-accent"
                          >
                            <Icon className="h-5 w-5" aria-hidden />
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
              {about.map((a) => (
                <Link
                  key={a.id}
                  href={`/writing/${a.slug}`}
                  className="rounded-xl border border-line bg-panel px-4 py-3 text-sm outline-none transition-colors hover:border-accent/40 focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <span className="block text-xs text-muted">Article</span>
                  <span className="mt-0.5 block font-medium text-ink">{a.title}</span>
                </Link>
              ))}
              <EditSlot action="item" type="projects" id={project.id} label={project.title} />
            </div>
          </aside>

          {/* story */}
          <div className="max-w-2xl">
            <section data-empty={project.inShort ? undefined : ""} className="mb-10 border-l-2 border-accent pl-5">
              <h2 className="font-mono text-[11px] uppercase tracking-wide text-muted">In short</h2>
              <p {...edit("inShort")} className="mt-2 text-lg leading-relaxed text-ink">{project.inShort}</p>
            </section>
            <ol className="grid gap-10">
              {storyOrder.map((s, i) => (
                <li key={s.key} data-empty={project.story[s.key] ? undefined : ""}>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm text-accent">0{i + 1}</span>
                    <h2 className="font-display text-xl font-semibold tracking-tight text-ink">
                      {s.label}
                    </h2>
                  </div>
                  <Story text={project.story[s.key]} {...edit(`story.${s.key}`)} />
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* how it works, then results */}
        {[
          { label: "How it works", field: "howItWorks", figures: project.howItWorks },
          { label: "Results", field: "results", figures: project.results },
        ].map(
          ({ label, field, figures }) =>
            figures && (
              <div key={label} className="mt-16">
                <div className="mb-6 flex items-center gap-3">
                  <span className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
                    {label}
                  </span>
                  <span className="h-px flex-1 bg-line" />
                </div>
                <div className="grid gap-8">
                  {figures.map((fig, i) => (
                    <figure key={fig.src} className="rounded-3xl border border-line bg-panel2/40 p-4 sm:p-6">
                      {/* figures have white backgrounds, so frame them as light panels in both themes */}
                      <div className="overflow-hidden rounded-2xl bg-white p-2 sm:p-4">
                        <Image
                          src={fig.src}
                          alt={fig.alt}
                          width={fig.width}
                          height={fig.height}
                          sizes="(max-width: 1200px) 100vw, 1100px"
                          className="mx-auto h-auto w-full max-w-4xl"
                        />
                      </div>
                      <figcaption {...edit(`${field}.${i}.caption`)} className="mx-auto mt-4 max-w-2xl text-center text-sm leading-relaxed text-muted">
                        {fig.caption}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            )
        )}

        {/* architecture */}
        {project.architecture && (
          <div className="mt-16">
            <div className="mb-6 flex items-center gap-3">
              <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent">System design</h2>
              <span className="h-px flex-1 bg-line" />
            </div>
            <ArchitectureDiagram architecture={project.architecture} projectId={project.id} />
          </div>
        )}

        {/* prev / next */}
        <nav className="mt-16 grid gap-4 border-t border-line pt-8 sm:grid-cols-2">
          <Link
            href={`/projects/${prev.slug}`}
            className="group flex flex-col rounded-2xl border border-line bg-panel p-5 outline-none transition-colors hover:border-accent/40 focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wide text-muted">
              <FiArrowLeft className="h-3.5 w-3.5" aria-hidden /> Previous
            </span>
            <span className="mt-1 font-display text-base font-semibold text-ink group-hover:text-accent">
              {prev.title}
            </span>
          </Link>
          <Link
            href={`/projects/${next.slug}`}
            className="group flex flex-col rounded-2xl border border-line bg-panel p-5 text-right outline-none transition-colors hover:border-accent/40 focus-visible:ring-2 focus-visible:ring-accent sm:items-end"
          >
            <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wide text-muted">
              Next <FiArrowRight className="h-3.5 w-3.5" aria-hidden />
            </span>
            <span className="mt-1 font-display text-base font-semibold text-ink group-hover:text-accent">
              {next.title}
            </span>
          </Link>
        </nav>
      </section>
      <Footer />
    </main>
  );
}
