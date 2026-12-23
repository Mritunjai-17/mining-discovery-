"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import type { Magazine } from "@/services/api/magazines";

export type MagazineReaderProps = Pick<Magazine, "pdfUrl" | "buttonLink" | "buttonText">;

const MagazineFlipBook = dynamic(() => import("@/components/features/MagazineFlipBook"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[70vh] w-full animate-pulse items-center justify-center rounded-sm bg-gray-100">
      <Loader2 className="size-8 animate-spin text-gray-400" />
    </div>
  ),
});

export default function MagazineReaderClient({ magazine }: { magazine: MagazineReaderProps }) {
  return (
    <MagazineFlipBook
      pdfUrl={magazine.pdfUrl}
      fallbackLink={magazine.buttonLink}
      fallbackText={magazine.buttonText}
    />
  );
}
