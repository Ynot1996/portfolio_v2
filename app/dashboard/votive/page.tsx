import type { Metadata } from "next";
import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";
import VotiveStats from "../../components/VotiveStats";

export const metadata: Metadata = {
  title: "Votive's numbers",
  robots: { index: false, follow: false },
};

// A summary, opened from Votive's row on the dashboard. The full numbers are in
// Votive's own dashboard, which it links to. Behind the same gate (middleware.ts).
export default function VotivePage() {
  return (
    <main className="mx-auto max-w-content px-5 pb-16 pt-24 sm:px-8">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-muted hover:text-ink"
      >
        <FiArrowLeft className="h-4 w-4" aria-hidden /> Dashboard
      </Link>
      <h1 className="mb-6 mt-8 font-serif text-4xl font-light tracking-tight">Votive</h1>
      <VotiveStats />
    </main>
  );
}
