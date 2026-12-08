import type { Metadata } from "next";
import Link from "next/link";
import { EditSlot } from "../components/edit/bridge";
import Footer from "../components/Footer";
import { articleDate, getArticles } from "../lib/articles";
import { editAttr } from "../lib/editRef";

export const metadata: Metadata = {
  title: "Writing — Tony Kang",
  description: "Articles by Tony Kang on building software: what worked, how it was tested and what it doesn't prove.",
};

export const revalidate = 60;

export default async function WritingIndex() {
  const articles = await getArticles();
  return (
    <main className="flex min-h-screen flex-col">
      <section className="mx-auto w-full max-w-[44rem] flex-1 px-5 pb-20 pt-28 sm:px-8 sm:pt-36">
        <h1 className="font-serif text-4xl font-light tracking-tight sm:text-5xl">Writing</h1>
        <EditSlot action="add" type="articles" label="Add article" />
        <EditSlot action="drafts" type="articles" label="Drafts" />
        {articles.length ? (
          <ul className="mt-10">
            {articles.map((a) => (
              <li key={a.id} className="border-t border-line py-8">
                <time dateTime={a.publishedOn} className="text-sm text-muted">
                  {articleDate(a.publishedOn)}
                </time>
                <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">
                  <Link
                    href={`/writing/${a.slug}`}
                    className="outline-none hover:text-accent focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    {a.title}
                  </Link>
                </h2>
                <p {...editAttr("articles", a.id, "summary")} className="mt-2 leading-relaxed text-muted">
                  {a.summary}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-10 text-muted">Nothing published yet.</p>
        )}
      </section>
      <Footer />
    </main>
  );
}
