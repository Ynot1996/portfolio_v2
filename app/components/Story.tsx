/** Plain text, where lines starting with "- " become a list. */
export default function Story({ text, ...edit }: { text: string }) {
  const lines = (text ?? "").split("\n").filter((l) => l.trim());
  const item = (l: string) => l.startsWith("- ");
  if (!lines.some(item)) {
    return (
      <p {...edit} className="mt-3 whitespace-pre-line leading-relaxed text-ink/80">
        {text}
      </p>
    );
  }
  return (
    <div {...edit} className="mt-3 leading-relaxed text-ink/80">
      {lines.filter((l) => !item(l)).map((l) => (
        <p key={l} className="mb-2">{l}</p>
      ))}
      <ul className="grid gap-2">
        {lines.filter(item).map((l) => (
          <li key={l} className="relative pl-5 before:absolute before:left-0 before:top-[0.65em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-accent">
            {l.slice(2)}
          </li>
        ))}
      </ul>
    </div>
  );
}
