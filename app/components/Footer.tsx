import Link from "next/link";
import { getContent } from "../lib/content";

export default async function Footer() {
  const { profile } = await getContent();
  return (
    <footer className="border-t border-line py-8">
      <div className="mx-auto flex max-w-content flex-col items-center justify-between gap-2 px-5 text-xs text-muted sm:flex-row sm:px-8">
        <span className="font-mono">
          {/* the owner's way in to edit mode: looks like plain text to visitors */}
          <a href="/edit" rel="nofollow" className="rounded outline-none focus-visible:ring-2 focus-visible:ring-accent">
            © {new Date().getFullYear()} {profile.name}
          </a>
        </span>
        <Link href="/about" className="rounded font-mono underline-offset-4 outline-none hover:text-ink hover:underline focus-visible:ring-2 focus-visible:ring-accent">
          About {profile.shortName}
        </Link>
        <span className="font-mono">Built with Next.js · TypeScript · Framer Motion</span>
      </div>
    </footer>
  );
}
