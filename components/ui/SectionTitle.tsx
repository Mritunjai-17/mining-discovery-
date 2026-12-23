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
      <span className="text-brand-gold">{lastWord}</span>
    </>
  );
}

export default function SectionTitle({ title, className = "", as: Tag = "h2" }: SectionTitleProps) {
  return (
    <div className={["mb-6", className].filter(Boolean).join(" ")}>
      <Tag className="text-navy text-2xl font-bold">
        <GoldenTitle text={title} />
      </Tag>
      <div className="mt-3 flex items-center">
        <div className="size-2.5 shrink-0 rounded-full bg-brand-gold" />
        <div className="h-px w-40 bg-linear-to-r from-navy to-[#08112100]" />
      </div>
    </div>
  );
}
