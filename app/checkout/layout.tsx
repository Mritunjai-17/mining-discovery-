import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Securely complete your Mining Discovery purchase.",
};

export default function CheckoutLayout({ children }: { children: ReactNode }) {
  return children;
}
