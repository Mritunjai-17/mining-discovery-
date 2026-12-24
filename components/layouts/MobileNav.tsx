"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { NAVIGATION_LINKS, SOCIAL_LINKS, SUBMIT_NEWS_LINK } from "@/config/constants";
import { getSocialIcon } from "@/config/content/social-icons";
import type { NewsCategory } from "@/services/api/news";
import ArticleSearch from "@/components/features/ArticleSearch";

interface MobileNavProps {
  categories: NewsCategory[];
}

export default function MobileNav({ categories }: MobileNavProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Prevent scroll when drawer is open. Save/restore instead of writing
  // "unset" unconditionally — the old version ran on mount and clobbered the
  // scroll lock owned by Modal (NewsletterPopup), which could leave the page
  // permanently unscrollable.
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  const closeMenu = () => setIsOpen(false);

  return (
    <div className="flex items-center gap-3 lg:hidden">
      {/* Mobile Search Toggle */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="bg-brand-sand hover:bg-brand-gold text-brand-navy flex size-10 shrink-0 items-center justify-center rounded-full transition-all hover:scale-105 active:scale-95 sm:hidden"
        aria-label="Search"
      >
        <Search size={18} />
      </button>

      {/* Mobile Menu Toggle */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex size-10 items-center justify-center rounded-full bg-gray-100 transition-all hover:bg-gray-200 active:scale-95"
        aria-label="Open navigation"
      >
        <div className="flex flex-col gap-1.5">
          <div className="bg-navy h-0.5 w-5 rounded-full" />
          <div className="bg-navy h-0.5 w-5 rounded-full" />
          <div className="bg-navy h-0.5 w-5 rounded-full" />
        </div>
      </button>

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          onClick={closeMenu}
          aria-hidden="true"
        />
      )}

      {/* Drawer */}
      <div
        className={`cubic-bezier(0.4, 0, 0.2, 1) fixed inset-y-0 right-0 z-50 flex w-[85vw] max-w-[320px] transform flex-col bg-white p-6 transition-transform duration-400 sm:w-[320px] ${
          isOpen ? "translate-x-0 shadow-2xl" : "translate-x-full"
        }`}
      >
        <div className="mb-6 flex items-center justify-between border-b border-gray-100 pb-4">
          <h2 className="text-navy text-xl font-black tracking-widest uppercase">Navigation</h2>
          <button
            type="button"
            onClick={closeMenu}
            className="hover:text-coral inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full p-3 text-gray-600 transition-all hover:rotate-90 hover:bg-red-50 active:scale-95"
            aria-label="Close menu"
          >
            <X className="size-6" />
          </button>
        </div>

        <div className="mb-6 block sm:hidden">
          <ArticleSearch onNavigate={closeMenu} />
        </div>

        <nav
          className="flex flex-col space-y-4 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)]"
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a")) {
              closeMenu();
            }
          }}
        >
          {NAVIGATION_LINKS.map((link) => {
            if (link.href === "/news") {
              return (
                <div key={link.href} className="flex flex-col space-y-2">
                  <Link
                    href={link.href}
                    onClick={closeMenu}
                    className="text-navy hover:text-coral text-lg font-bold transition-colors"
                  >
                    {link.label}
                  </Link>
                  <div className="ml-4 flex flex-col space-y-2 border-l-2 border-gray-100 py-2 pl-4">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/news?category=${cat.slug}`}
                        onClick={closeMenu}
                        className="hover:text-coral text-sm font-semibold text-gray-600 transition-colors"
                      >
                        {cat.category}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            }

            if (link.href === "/magazine") {
              return (
                <div key={link.href} className="flex flex-col space-y-2">
                  <Link
                    href={link.href}
                    onClick={closeMenu}
                    className="text-navy hover:text-coral text-lg font-bold transition-colors"
                  >
                    {link.label}
                  </Link>
                  <div className="ml-4 flex flex-col space-y-2 border-l-2 border-gray-100 py-2 pl-4">
                    <Link
                      href="/magazine"
                      onClick={closeMenu}
                      className="hover:text-coral text-sm font-semibold text-gray-600 transition-colors"
                    >
                      Magazine
                    </Link>
                    <Link
                      href="/newsletter"
                      onClick={closeMenu}
                      className="hover:text-coral text-sm font-semibold text-gray-600 transition-colors"
                    >
                      Newsletter
                    </Link>
                    <Link
                      href="/article"
                      onClick={closeMenu}
                      className="hover:text-coral text-sm font-semibold text-gray-600 transition-colors"
                    >
                      Article
                    </Link>
                    <Link
                      href="/ceo-profiles"
                      onClick={closeMenu}
                      className="hover:text-coral text-sm font-semibold text-gray-600 transition-colors"
                    >
                      CEO Profiles
                    </Link>
                    <Link
                      href="/company-profiles"
                      onClick={closeMenu}
                      className="hover:text-coral text-sm font-semibold text-gray-600 transition-colors"
                    >
                      Company Profile
                    </Link>
                  </div>
                </div>
              );
            }

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className="text-navy hover:text-coral text-lg font-bold transition-colors"
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-editorial-border mt-auto space-y-4 border-t pt-5">
          <div className="flex items-center justify-center gap-2">
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.key}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className="text-editorial-secondary hover:bg-editorial-surface hover:text-brand-navy inline-flex size-10 items-center justify-center rounded-sm transition-colors"
              >
                {getSocialIcon(social.key, 16)}
              </a>
            ))}
          </div>
          <Link
            href={SUBMIT_NEWS_LINK.href}
            onClick={closeMenu}
            className="bg-navy hover:bg-brand-bronze flex w-full items-center justify-center rounded-sm px-4 py-3.5 text-sm font-bold tracking-wider text-white uppercase transition-colors active:scale-95"
          >
            {SUBMIT_NEWS_LINK.label}
          </Link>
        </div>
      </div>
    </div>
  );
}
