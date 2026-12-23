export default function JsonLd({ data }: { data: Record<string, unknown> }) {
  // Escape "<" so a CMS value containing "</script>" cannot break out of this
  // <script> tag and inject markup (JSON.stringify alone does not neutralize it).
  // The < sequence still parses back to "<" for structured-data consumers.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
