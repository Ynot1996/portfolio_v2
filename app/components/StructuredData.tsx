/** Facts about the page for search engines. "<" is escaped so that text from the CMS can't end the script. */
export default function StructuredData({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
