import type { Metadata } from "next";
import Projects from "../components/Projects";
import Footer from "../components/Footer";
import { getContent, getCrowd } from "../lib/content";

export const metadata: Metadata = {
  title: "Projects — Tony Kang",
  description:
    "Full-stack, AI/ML, fintech and coursework projects by Tony Kang, each with its story, system design and results.",
};

export const revalidate = 60;

export default async function ProjectsIndex() {
  const { projects } = await getContent();
  return (
    <main className="pt-16">
      <Projects projects={projects} crowd={await getCrowd(projects)} heading="h1" />
      <Footer />
    </main>
  );
}
