"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

interface NavDropdownProps {
  href: string;
  label: string;
  isActive?: boolean;
  children: React.ReactNode;
}

/** Header nav item with a dropdown. Opens on hover for pointer devices
 *  (CSS group-hover), and on first tap for touch devices (iPad shows the
 *  desktop nav at lg: but has no hover — without this, tapping the trigger
 *  just navigated and the dropdown could never open). Second tap navigates. */
export default function NavDropdown({ href, label, isActive = false, children }: NavDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  // Input type of the tap in progress. A device-level matchMedia("(hover:
  // none)") check is NOT enough: an iPad with a Magic Keyboard / trackpad /
  // Pencil reports hover:hover, but a finger tap still has no hover — so we
  // detect per-event via pointerType instead of per-device.
  const lastPointerType = useRef("");

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  return (
    <div ref={ref} className="group relative flex h-full items-center">
      <Link
        href={href}
        onPointerDown={(e) => {
          lastPointerType.current = e.pointerType;
        }}
        onClick={(e) => {
          const isTouch =
            lastPointerType.current === "touch" ||
            lastPointerType.current === "pen" ||
            (lastPointerType.current === "" && window.matchMedia("(hover: none)").matches);
          lastPointerType.current = "";
          if (!open && isTouch) {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={`flex h-full items-center gap-1 border-b-2 px-2 text-[13px] font-semibold whitespace-nowrap transition-colors xl:px-2.5 xl:text-sm 2xl:px-3 ${
          isActive
            ? "border-brand-gold text-brand-navy"
            : "text-editorial-text hover:text-brand-bronze group-hover:text-brand-bronze border-transparent"
        }`}
      >
        {label}
        <ChevronDown
          className={`size-3.5 transition-transform duration-200 group-hover:rotate-180 ${open ? "rotate-180" : ""}`}
        />
      </Link>

      <div
        onClick={() => setOpen(false)}
        className={`border-editorial-border absolute top-full left-0 z-50 min-w-56 rounded-b-md border border-t-0 bg-white shadow-lg transition-all duration-200 group-hover:visible group-hover:opacity-100 ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        {children}
      </div>
    </div>
  );
}
