interface SectionTitleProps {
  title: string;
  className?: string;
  as?: "h1" | "h2" | "h3";
}

function GoldenTitle({ text }: { text: string }) {
  const words = text.trim().split(/\s+/);
  if (words.length === 1) return <>{text}</>;
  const firstPart = words.slice(0, -1).join(" ");
  const lastWord = words[words.length - 1];
  return (
    <>
      {firstPart}{" "}
      <span className="text-brand-bronze">{lastWord}</span>
    </>
  );
}

export default function SectionTitle({ title, className = "", as: Tag = "h2" }: SectionTitleProps) {
  return (
    <div className={["mb-6", className].filter(Boolean).join(" ")}>
      <Tag className="text-navy text-2xl font-bold">
        <GoldenTitle text={title} />
      </Tag>
    </div>
  );
}
