import Container from "./Container";

interface PageHeroProps {
  /** Main page title rendered as <h1> */
  title: string;
}

/**
 * Renders a title string where the last word is highlighted in coral.
 * e.g. "About Us" → About <coral>Us</coral>
 * Single-word titles render fully in white.
 */
function GoldenTitle({ text, className }: { text: string; className: string }) {
  const words = text.trim().split(/\s+/);
  if (words.length === 1) return <span className={className}>{text}</span>;
  const firstPart = words.slice(0, -1).join(" ");
  const lastWord = words[words.length - 1];
  return (
    <span className={className}>
      {firstPart}{" "}
      <span className="text-coral">{lastWord}</span>
    </span>
  );
}

/**
 * Standardised dark-navy hero banner used across all section pages.
 * Renders only the page title as <h1> — no eyebrow or description.
 */
export default function PageHero({ title }: PageHeroProps) {
  return (
    <section className="bg-navy py-16">
      <Container>
        <h1 className="text-4xl font-extrabold text-white md:text-5xl">
          <GoldenTitle text={title} className="" />
        </h1>
      </Container>
    </section>
  );
}
