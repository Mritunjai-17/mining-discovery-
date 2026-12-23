import BookshelfBase from "./BookshelfBase";
import type { BookshelfItem } from "./BookshelfBase";
import type { Magazine } from "@/services/api/magazines";

interface DigitalBookshelfProps {
  magazines: Magazine[];
  /** carousel = flat pages of 4 (default), grid = continuous list */
  mode?: "carousel" | "grid";
}

export default function DigitalBookshelf({ magazines, mode = "carousel" }: DigitalBookshelfProps) {
  const items: BookshelfItem[] = magazines.map((mag) => ({
    id: mag.id,
    documentId: mag.documentId,
    title: mag.title,
    coverImage: mag.coverImage ?? null,
    date: mag.publishDate,
    href: `/magazine/${mag.documentId}`,
  }));

  return (
    <BookshelfBase
      items={items}
      variant="magazine"
      mode={mode}
      pageSize={4}
      emptyMessage="No editions on the shelf yet."
    />
  );
}
