"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import NavDropdown from "./NavDropdown";
import { NAVIGATION_LINKS } from "@/config/constants";
import type { NewsCategory } from "@/services/api/news";

interface HeaderNavProps {
  categories: NewsCategory[];
}

const DIGITAL_EDITION_ROUTES = [
  "/magazine",
  "/newsletter",
  "/article",
  "/ceo-profiles",
  "/company-profiles",
];

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/magazine") {
    return DIGITAL_EDITION_ROUTES.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`)
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function HeaderNav({ categories }: HeaderNavProps) {
  const pathname = usePathname() ?? "";

  return (
    <nav
      aria-label="Primary navigation"
      className="hidden h-full items-center lg:flex xl:gap-1 2xl:gap-2"
    >
      {NAVIGATION_LINKS.map((link) => {
        const active = isRouteActive(pathname, link.href);

        if (link.href === "/news") {
          return (
            <NavDropdown key={link.href} href={link.href} label={link.label} isActive={active}>
              <div className="max-h-72 space-y-0.5 overflow-y-auto overscroll-contain px-2 py-2.5">
                <Link
                  href="/news"
                  className="text-brand-navy hover:bg-editorial-surface hover:text-brand-bronze block rounded px-3 py-2 text-xs font-bold tracking-wider uppercase transition-colors"
                >
                  View All
                </Link>
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/news?category=${cat.slug}`}
                    className="text-editorial-text hover:bg-editorial-surface hover:text-brand-bronze block rounded px-3 py-2 text-xs font-semibold transition-colors"
                  >
                    {cat.category}
                  </Link>
                ))}
              </div>
            </NavDropdown>
          );
        }

        if (link.href === "/magazine") {
          return (
            <NavDropdown key={link.href} href={link.href} label={link.label} isActive={active}>
              <div className="max-h-72 space-y-0.5 overflow-y-auto overscroll-contain px-2 py-2.5">
                <Link
                  href="/magazine"
                  className="text-editorial-text hover:bg-editorial-surface hover:text-brand-bronze block rounded px-3 py-2 text-xs font-semibold transition-colors"
                >
                  Magazine
                </Link>
                <Link
                  href="/newsletter"
                  className="text-editorial-text hover:bg-editorial-surface hover:text-brand-bronze block rounded px-3 py-2 text-xs font-semibold transition-colors"
                >
                  Newsletter
                </Link>
                <Link
                  href="/article"
                  className="text-editorial-text hover:bg-editorial-surface hover:text-brand-bronze block rounded px-3 py-2 text-xs font-semibold transition-colors"
                >
                  Article
                </Link>
                <Link
                  href="/ceo-profiles"
                  className="text-editorial-text hover:bg-editorial-surface hover:text-brand-bronze block rounded px-3 py-2 text-xs font-semibold transition-colors"
                >
                  CEO Profiles
                </Link>
                <Link
                  href="/company-profiles"
                  className="text-editorial-text hover:bg-editorial-surface hover:text-brand-bronze block rounded px-3 py-2 text-xs font-semibold transition-colors"
                >
                  Company Profile
                </Link>
              </div>
            </NavDropdown>
          );
        }

        return (
          <Link
            key={link.href}
            href={link.href}
            className={`flex h-full items-center border-b-2 px-2 text-[13px] font-semibold whitespace-nowrap transition-colors xl:px-2.5 xl:text-sm 2xl:px-3 ${
              active
                ? "border-brand-gold text-brand-navy"
                : "text-editorial-text hover:text-brand-bronze border-transparent"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
