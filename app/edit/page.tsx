import type { Metadata } from "next";
import EditLogin from "./EditLogin";

// The owner's way in to edit mode. Reached from the © line in the footer.
export const metadata: Metadata = {
  title: "Edit site — Tony Kang",
  robots: { index: false, follow: false },
};

export default function EditPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-grid px-5 pt-16">
      <div className="w-full max-w-sm rounded-3xl border border-line bg-panel p-8 shadow-soft">
        <h1 className="font-serif text-3xl font-light tracking-tight">Edit this site</h1>
        <p className="mb-6 mt-2 text-sm text-muted">Use your CMS admin account, the same one as /admin.</p>
        <EditLogin />
      </div>
    </main>
  );
}
