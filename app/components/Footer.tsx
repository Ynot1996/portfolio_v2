import Link from "next/link";
import { getContent, getServices } from "../lib/content";

export default async function Footer() {
  const [{ profile }, services] = await Promise.all([getContent(), getServices()]);
  const link =
    "rounded font-mono underline-offset-4 outline-none hover:text-ink hover:underline focus-visible:ring-2 focus-visible:ring-accent";
  return (
    <footer className="border-t border-line py-8">
      <div className="mx-auto flex max-w-content flex-col items-center justify-between gap-2 px-5 text-xs text-muted sm:px-8 md:flex-row">
        <span className="font-mono">
          {/* the owner's way in to edit mode: looks like plain text to visitors */}
          <a href="/edit" rel="nofollow" className="rounded outline-none focus-visible:ring-2 focus-visible:ring-accent">
            © {new Date().getFullYear()} {profile.name}
          </a>
        </span>
        <span className="flex gap-5">
          <Link href="/about" className={link}>
            About {profile.shortName}
          </Link>
          {services.length > 0 && (
            <Link href="/services" className={link}>
              Freelance
            </Link>
          )}
        </span>
        <span className="font-mono">Built with Next.js · TypeScript · Framer Motion</span>
      </div>
    </footer>
  );
}
