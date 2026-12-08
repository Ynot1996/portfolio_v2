import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import ArticleView from "../../components/ArticleView";
import Footer from "../../components/Footer";
import { getDraft } from "../../lib/articles";
import { getContent } from "../../lib/content";
import { CMS_COOKIE } from "../../lib/dashAuth";

// An unpublished article as it will look. The CMS only returns it to the owner's login.
export const metadata: Metadata = { title: "Draft", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function DraftPage({ params }: { params: { id: string } }) {
  const token = cookies().get(CMS_COOKIE)?.value;
  const article = token ? await getDraft(params.id, token) : null;
  if (!article) notFound();
  if (article.published) redirect(`/writing/${article.slug}`);
  const { projects } = await getContent();
  return (
    <main>
      <p className="fixed inset-x-0 top-16 z-40 bg-amber-300 px-5 py-2 text-center text-sm font-medium text-black">
        Draft: only you can see this. To publish it, open Details and tick Published.
      </p>
      <ArticleView article={article} projectTitle={projects.find((p) => p.slug === article.project)?.title} />
      <Footer />
    </main>
  );
}
