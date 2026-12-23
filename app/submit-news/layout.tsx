import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Submit News",
  description:
    "Submit your mining news, press releases, and stories to Mining Discovery.",
};

export default function SubmitNewsLayout({ children }: { children: ReactNode }) {
  return children;
}
