import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowUpRight, FiExternalLink, FiMail } from "react-icons/fi";
import type { Project } from "../data";
import { EditSlot } from "../components/edit/bridge";
import Footer from "../components/Footer";
import Story from "../components/Story";
import StructuredData from "../components/StructuredData";
import { getContent, getServices } from "../lib/content";
import { editAttr } from "../lib/editRef";
import { servicesData } from "../lib/search";

export const metadata: Metadata = {
  title: "Freelance web developer in London: websites, AI tools, 3D — Tony Kang",
  description:
    "Hire Tony Kang for a website you can edit yourself, AI that turns PDFs into data you can check, or a 3D or multiplayer web experience. See the work, then email for a quote.",
};

export const revalidate = 60;

function EmailButton({ email }: { email: string }) {
  return (
    <a
      href={`mailto:${email}?subject=${encodeURIComponent("Freelance project")}`}
      className="inline-flex items-center gap-2 rounded-xl bg-ink px-6 py-3 text-sm font-medium text-bg outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-accent"
    >
      <FiMail className="h-4 w-4" aria-hidden /> Email me for a quote
    </a>
  );
}

/** Something already built, to judge the work by. */
function Proof({ project }: { project: Project }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-panel shadow-soft">
      <Link
        href={`/projects/${project.slug}`}
        aria-label={`${project.title}: how it was built`}
        className="relative block aspect-[16/9] bg-panel2 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
      >
        <Image
          src={project.image}
          alt=""
          fill
          sizes="(min-width: 1024px) 32rem, 100vw"
          className={project.imageFit === "contain" ? "object-contain" : "object-cover"}
        />
      </Link>
      <div className="p-5">
        <h3 className="font-display text-lg font-semibold tracking-tight">{project.title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-muted">{project.oneLiner}</p>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
          <Link href={`/projects/${project.slug}`} className="inline-flex items-center gap-1 text-ink transition-colors hover:text-accent">
            How it was built <FiArrowUpRight className="h-4 w-4" aria-hidden />
          </Link>
          {project.live && (
            <a
              href={project.live}
              target="_blank"
              rel="noopener" // the app may know its visitor came from here
              className="inline-flex items-center gap-1 text-muted transition-colors hover:text-ink"
            >
              Try it <FiExternalLink className="h-3.5 w-3.5" aria-hidden />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

export default async function ServicesPage() {
  const [{ profile, projects }, services] = await Promise.all([getContent(), getServices()]);
  if (!services.length) notFound();
  return (
    <main className="flex min-h-screen flex-col">
      <StructuredData data={servicesData(services)} />
      <div className="mx-auto w-full max-w-content flex-1 px-5 pb-20 pt-28 sm:px-8 sm:pt-36">
        <header className="max-w-2xl">
          <h1 className="font-serif text-4xl font-light tracking-tight sm:text-6xl">Freelance web, AI and 3D development</h1>
          <p className="mt-5 text-lg leading-relaxed text-muted">
            I&apos;m {profile.shortName}, a software engineer in London. Here is what I can build for you, each next to
            something I have already built, so you can judge the work first.
          </p>
          <div className="mt-8">
            <EmailButton email={profile.email} />
          </div>
        </header>

        <div className="mt-16">
          {services.map((s) => {
            const edit = (path: string) => editAttr("services", s.id, path);
            const proof = s.projects.flatMap((slug) => projects.find((p) => p.slug === slug) ?? []);
            return (
              <section key={s.id ?? s.title} className="grid gap-8 border-t border-line py-12 lg:grid-cols-2 lg:gap-14">
                {/* stays in view beside more than one project */}
                <div className="self-start lg:sticky lg:top-24">
                  <h2 {...edit("title")} className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                    {s.title}
                  </h2>
                  <p {...edit("blurb")} className="mt-4 text-lg leading-relaxed text-ink/80">
                    {s.blurb}
                  </p>
                  <Story text={s.included} {...edit("included")} />
                  {s.startingPrice && (
                    <p {...edit("startingPrice")} className="mt-5 font-medium">
                      {s.startingPrice}
                    </p>
                  )}
                  {s.tags.length > 0 && (
                    <ul {...edit("tags")} aria-label="Built with" className="mt-6 flex flex-wrap gap-2">
                      {s.tags.map((t) => (
                        <li key={t} className="rounded-full bg-panel2 px-2.5 py-1 font-mono text-[11px] text-muted">
                          {t}
                        </li>
                      ))}
                    </ul>
                  )}
                  <EditSlot action="item" type="services" id={s.id} label={s.title} />
                </div>
                {proof.length > 0 && (
                  <div className="grid content-start gap-6">
                    {proof.map((p) => (
                      <Proof key={p.slug} project={p} />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
          <EditSlot action="add" type="services" label="Add service" />
        </div>

        <section className="border-t border-line pt-12">
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Have something in mind?</h2>
          <p className="mb-7 mt-4 max-w-xl leading-relaxed text-muted">
            Email me a few lines: what you need, who it&apos;s for, and when you need it by. I&apos;ll reply with any
            questions and a quote.
          </p>
          <EmailButton email={profile.email} />
        </section>
      </div>
      <Footer />
    </main>
  );
}
