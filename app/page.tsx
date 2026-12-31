import Hero from "./components/Hero";
import TechStack from "./components/TechStack";
import Projects from "./components/Projects";
import Timeline from "./components/Timeline";
import Footer from "./components/Footer";
import StructuredData from "./components/StructuredData";
import { getContent, getCrowd, getVisits } from "./lib/content";
import { homeData } from "./lib/search";

// Re-read the CMS at most once a minute (ISR).
export const revalidate = 60;

export default async function Home() {
  const [{ profile, stats, techGroups, projects, timeline }, visits] = await Promise.all([getContent(), getVisits()]);
  const crowd = await getCrowd(projects);
  return (
    <main>
      <StructuredData data={homeData(profile, techGroups.flatMap((g) => g.items.map((t) => t.name)), projects)} />
      <Hero profile={profile} stats={stats} visits={visits} game={projects.find((p) => p.slug === "votive")?.live} crowd={crowd} />
      <TechStack techGroups={techGroups} />
      <Projects projects={projects} crowd={crowd} />
      <Timeline timeline={timeline}>
        <Footer />
      </Timeline>
    </main>
  );
}
