import Hero from "./components/Hero";
import TechStack from "./components/TechStack";
import Projects from "./components/Projects";
import Timeline from "./components/Timeline";
import Footer from "./components/Footer";
import { getContent, getVisits } from "./lib/content";

// Re-read the CMS at most once a minute (ISR).
export const revalidate = 60;

export default async function Home() {
  const [{ profile, stats, techGroups, projects, timeline }, visits] = await Promise.all([getContent(), getVisits()]);
  return (
    <main>
      <Hero profile={profile} stats={stats} visits={visits} />
      <TechStack techGroups={techGroups} />
      <Projects projects={projects} />
      <Timeline timeline={timeline}>
        <Footer />
      </Timeline>
    </main>
  );
}
