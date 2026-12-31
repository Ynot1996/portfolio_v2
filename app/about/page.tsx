import type { Metadata } from "next";
import Link from "next/link";
import Footer from "../components/Footer";
import StructuredData from "../components/StructuredData";
import { answers } from "../lib/about";
import { getContent, getServices } from "../lib/content";
import { aboutData } from "../lib/search";

export const metadata: Metadata = {
  title: "About Tony Kang (Wen-Teng Kang), software engineer in London",
  description:
    "Who Tony Kang is, what Tony has built, from the online game Votive to research on AI code repair, and how to get in touch.",
};

export const revalidate = 60;

/** Addresses in a sentence, as links. */
const linked = (text: string) =>
  text.split(/(https?:\/\/[^\s,]*[^\s,.]|[\w.+-]+@[\w-]+\.[\w.-]*\w)/).map((part, i) =>
    i % 2 ? (
      <a key={i} href={part.includes("@") ? `mailto:${part}` : part} className="break-words text-ink underline decoration-accent underline-offset-4 hover:text-accent">
        {part.replace(/^https?:\/\/(www\.)?/, "")}
      </a>
    ) : (
      part
    )
  );

export default async function AboutPage() {
  const [content, services] = await Promise.all([getContent(), getServices()]);
  const { profile, projects, techGroups } = content;
  const questions = answers(content, services);
  return (
    <main className="flex min-h-screen flex-col">
      <StructuredData data={aboutData(profile, techGroups.flatMap((g) => g.items.map((t) => t.name)), projects, questions)} />
      <div className="mx-auto w-full max-w-[44rem] flex-1 px-5 pb-20 pt-28 sm:px-8 sm:pt-36">
        <h1 className="font-serif text-4xl font-light tracking-tight sm:text-5xl">About {profile.shortName}</h1>
        <dl className="mt-10">
          {questions.map(({ q, a }) => (
            <div key={q} className="border-t border-line py-7">
              <dt className="font-display text-xl font-semibold tracking-tight text-ink">{q}</dt>
              <dd className="mt-2 leading-relaxed text-ink/80">{linked(a)}</dd>
            </div>
          ))}
        </dl>
        <section className="border-t border-line pt-7">
          <h2 className="font-display text-xl font-semibold tracking-tight text-ink">Every project</h2>
          <ul className="mt-4 grid gap-3">
            {projects.map((p) => (
              <li key={p.slug} className="leading-relaxed">
                <Link
                  href={`/projects/${p.slug}`}
                  className="font-medium text-ink underline decoration-accent underline-offset-4 outline-none hover:text-accent focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {p.title}
                </Link>
                <span className="block text-sm text-muted">{p.oneLiner}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <Footer />
    </main>
  );
}
