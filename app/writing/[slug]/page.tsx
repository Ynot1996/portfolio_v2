import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleView from "../../components/ArticleView";
import Footer from "../../components/Footer";
import StructuredData from "../../components/StructuredData";
import { getArticles, getArticlesOrNone } from "../../lib/articles";
import { getContent } from "../../lib/content";
import { articleData } from "../../lib/search";
import { SHARE_IMAGE } from "../../lib/site";

export const revalidate = 60;
export const dynamicParams = true;

type Props = { params: { slug: string } };

export async function generateStaticParams() {
  return (await getArticlesOrNone()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = (await getArticles()).find((a) => a.slug === params.slug);
  if (!article) return { title: "Article not found" };
  return {
    title: `${article.title} — Tony Kang`,
    description: article.summary,
    openGraph: {
      title: article.title,
      description: article.summary,
      type: "article",
      locale: "en_GB",
      publishedTime: article.publishedOn,
      authors: ["Tony Kang"],
      images: [SHARE_IMAGE],
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const [articles, { projects }] = await Promise.all([getArticles(), getContent()]);
  const article = articles.find((a) => a.slug === params.slug);
  if (!article) notFound();
  return (
    <main>
      <StructuredData data={articleData(article)} />
      <ArticleView article={article} projectTitle={projects.find((p) => p.slug === article.project)?.title} />
      <Footer />
    </main>
  );
}
