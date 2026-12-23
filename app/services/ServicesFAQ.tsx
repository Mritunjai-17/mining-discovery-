import Accordion, { type AccordionItem } from "@/components/ui/Accordion";

export default function ServicesFAQ({ items }: { items: AccordionItem[] }) {
  return <Accordion items={items} numbered defaultOpen={0} />;
}
