import Link from "next/link";
import BrandLogo from "./BrandLogo";
import HeaderNav from "./HeaderNav";
import { SOCIAL_LINKS, SUBMIT_NEWS_LINK } from "@/config/constants";
import { getNewsCategories } from "@/services/api/news";
import ArticleSearch from "@/components/features/ArticleSearch";
import MobileNav from "@/components/layouts/MobileNav";
import { getSocialIcon } from "@/config/content/social-icons";

export default async function Header() {
  const categories = await getNewsCategories();

  return (
    <header className="border-editorial-border sticky top-0 z-50 h-[72px] w-full border-b bg-white">
      <div className="homepage-container flex h-full items-center justify-between gap-4 xl:gap-6">
        <div className="flex h-full min-w-0 items-center gap-6 lg:gap-4 xl:gap-6 2xl:gap-8">
          <BrandLogo
            className="w-32 shrink-0 sm:w-36 lg:w-28 xl:w-36 2xl:w-40"
            imageClassName="max-h-12 object-contain"
            preload
          />
          <HeaderNav categories={categories} />
        </div>

        <div className="flex shrink-0 items-center gap-3 xl:gap-4">
          <div className="hidden sm:block">
            <ArticleSearch />
          </div>

          <div className="hidden items-center gap-1 2xl:flex" aria-label="Social media links">
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.key}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className="text-editorial-secondary hover:bg-editorial-surface hover:text-brand-navy inline-flex size-8 items-center justify-center rounded-sm transition-colors"
              >
                {getSocialIcon(social.key, 14)}
              </a>
            ))}
          </div>

          <Link
            href={SUBMIT_NEWS_LINK.href}
            aria-label={SUBMIT_NEWS_LINK.label}
            className="bg-brand-navy hover:bg-brand-bronze hidden shrink-0 items-center rounded-sm px-3.5 py-2 text-xs font-semibold tracking-wide whitespace-nowrap text-white transition-colors lg:inline-flex"
          >
            <span className="xl:hidden">Submit PR</span>
            <span className="hidden xl:inline">{SUBMIT_NEWS_LINK.label}</span>
          </Link>

          <MobileNav categories={categories} />
        </div>
      </div>
    </header>
  );
}
