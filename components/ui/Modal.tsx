"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface ModalProps {
  open: boolean;
  /** Called on Escape, backdrop click, or programmatic dismiss. */
  onClose: () => void;
  /** Accessible name when there is no visible title element to reference. */
  label?: string;
  /** id of the visible element that labels the dialog (takes precedence over `label`). */
  labelledBy?: string;
  children: ReactNode;
  /** Classes for the dialog panel — the focus-trapped surface. */
  panelClassName?: string;
  /** Classes for the backdrop overlay. */
  backdropClassName?: string;
  /** Classes for the centering container. */
  className?: string;
}

/**
 * Accessible modal dialog: role="dialog" + aria-modal, focus trap, Escape to
 * close, body scroll lock, and focus restoration to the trigger on close.
 * Keeps these behaviors in one place so every modal in the app is consistent.
 */
export default function Modal({
  open,
  onClose,
  label,
  labelledBy,
  children,
  panelClassName,
  backdropClassName,
  className,
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  // Keep the latest onClose without making it an effect dependency, so the
  // setup/teardown only runs on open/close transitions (not on every parent
  // re-render — critical for modals containing controlled inputs).
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;

    const panel = panelRef.current;
    restoreFocusRef.current = document.activeElement as HTMLElement | null;

    // Move focus into the dialog so screen readers announce it and Tab is trapped.
    panel?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab" || !panel) return;

      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement
      );
      if (items.length === 0) {
        e.preventDefault();
        panel.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      // Focus ended up outside the dialog (e.g. it opened on a timer while the
      // user was mid-page): pull it back in rather than tabbing the page behind.
      if (!panel.contains(active)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
        return;
      }
      if (e.shiftKey && (active === first || active === panel)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      const restore = restoreFocusRef.current;
      if (restore?.isConnected) restore.focus();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className={cn("fixed inset-0 z-50 flex items-center justify-center p-4", className)}>
      <div
        aria-hidden="true"
        className={cn("absolute inset-0", backdropClassName)}
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={labelledBy ? undefined : label}
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className={cn("relative z-10 outline-none", panelClassName)}
      >
        {children}
      </div>
    </div>
  );
}
