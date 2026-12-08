import Link from "next/link";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import { articleDate, type Article } from "../lib/articles";
import { editAttr } from "../lib/editRef";
import { EditSlot } from "./edit/bridge";

// Rendered on the server: readers download the text, not the Markdown library.
const parts: Components = {
  // the page title is the only h1
  h1: ({ children }) => <h2 className="mt-12 font-display text-2xl font-semibold tracking-tight">{children}</h2>,
  h2: ({ children }) => <h2 className="mt-12 font-display text-2xl font-semibold tracking-tight">{children}</h2>,
  h3: ({ children }) => <h3 className="mt-8 font-display text-lg font-semibold tracking-tight">{children}</h3>,
  p: ({ children }) => <p className="mt-5">{children}</p>,
  ul: ({ children }) => <ul className="mt-5 list-disc space-y-2 pl-6 marker:text-muted">{children}</ul>,
  ol: ({ children }) => <ol className="mt-5 list-decimal space-y-2 pl-6 marker:text-muted">{children}</ol>,
  a: ({ href, children }) => (
    <a href={href} className="text-accent underline underline-offset-4 hover:text-ink">
      {children}
    </a>
  ),
  blockquote: ({ children }) => <blockquote className="mt-5 border-l-2 border-accent pl-5 text-muted">{children}</blockquote>,
  code: ({ children }) => <code className="rounded bg-panel2 px-1.5 py-0.5 font-mono text-[0.86em]">{children}</code>,
  pre: ({ children }) => (
    <pre className="mt-6 overflow-x-auto rounded-2xl border border-line bg-panel2 p-5 text-sm leading-relaxed [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-[1em]">
      {children}
    </pre>
  ),
  // eslint-disable-next-line @next/next/no-img-element -- size unknown, so next/image can't be used
  img: ({ src, alt }) => <img src={src} alt={alt ?? ""} loading="lazy" className="mt-6 w-full rounded-2xl border border-line" />,
  table: ({ children }) => (
    <div className="mt-6 overflow-x-auto">
      <table className="w-full min-w-[480px] border-collapse text-left text-base">{children}</table>
    </div>
  ),
  th: ({ children }) => <th className="border-b border-line py-2 pr-6 align-bottom text-sm font-semibold">{children}</th>,
  td: ({ children }) => <td className="border-b border-line py-2 pr-6 align-top">{children}</td>,
  hr: () => <hr className="mt-10 border-line" />,
};

export default function ArticleView({ article, projectTitle }: { article: Article; projectTitle?: string }) {
  const edit = (path: string) => editAttr("articles", article.id, path);
  return (
    <article className="mx-auto max-w-[44rem] px-5 pb-20 pt-28 sm:px-8 sm:pt-36">
      <Link
        href="/writing"
        className="inline-flex items-center gap-2 text-sm text-muted outline-none transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-accent"
      >
        <FiArrowLeft className="h-4 w-4" aria-hidden /> All articles
      </Link>
      <h1 {...edit("title")} className="mt-6 font-serif text-4xl font-light leading-tight tracking-tight sm:text-5xl">
        {article.title}
      </h1>
      {article.publishedOn && (
        <time dateTime={article.publishedOn} className="mt-4 block text-sm text-muted">
          {articleDate(article.publishedOn)}
        </time>
      )}
      <EditSlot action="item" type="articles" id={article.id} label={article.title} />
      <div {...edit("body")} className="mt-8 text-lg leading-relaxed text-ink/90">
        {article.body && (
          <Markdown remarkPlugins={[remarkGfm]} components={parts}>
            {article.body}
          </Markdown>
        )}
      </div>
      {article.project && projectTitle && (
        <Link
          href={`/projects/${article.project}`}
          className="group mt-14 flex items-center justify-between gap-4 rounded-2xl border border-line bg-panel p-5 outline-none transition-colors hover:border-accent/40 focus-visible:ring-2 focus-visible:ring-accent"
        >
          <span>
            <span className="block text-sm text-muted">The project behind this article</span>
            <span className="mt-1 block font-display font-semibold group-hover:text-accent">{projectTitle}</span>
          </span>
          <FiArrowRight className="h-5 w-5 shrink-0 text-muted" aria-hidden />
        </Link>
      )}
    </article>
  );
}
