import type { Metadata } from "next";
import NewsSection from "@/components/NewsSection";
import EditorsPicks from "@/components/EditorsPicks";
import WorldTopNews from "@/components/WorldTopNews";
import AnimatedAdBanner from "@/components/features/AnimatedAdBanner";
import { getNewsArticles, getAllCategoryData } from "@/services/api/news";
import { getAdvertisements } from "@/services/api/advertisements";
import { getMagazines } from "@/services/api/magazines";
import { getProjects } from "@/services/api/projects";
import { getReports } from "@/services/api/reports";

export const metadata: Metadata = {
  title: {
    absolute: "Mining Discovery — Mining News, Insights & Analysis",
  },
  description:
    "Mining Discovery is the first choice for mining news and insights — covering exploration, production, regulation, investment, and ESG across global mining markets.",
};

export default async function Home() {
  const [articles, categoryData, ads, magazines, projects, reports] = await Promise.all([
    // 30 so the Latest News column has enough stories to fill its height
    getNewsArticles(30),
    getAllCategoryData(5),
    getAdvertisements(25),
    getMagazines(3),
    getProjects(4),
    getReports(4),
  ]);

  const newsSectionCategories = categoryData.slice(0, 3);
  const worldTopNewsCategories = categoryData.slice(3);
  const horizontalAds = ads.filter((ad) => !ad.verticalBanner);

  return (
    <main className="bg-background">
      <h1 className="sr-only">Mining Discovery - The First Choice for Mining News and Insights</h1>
      <div id="magazine">
        <NewsSection articles={articles} categoryData={newsSectionCategories} ads={ads} />
      </div>

      {horizontalAds.length > 0 && (
        <div className="border-editorial-border border-t bg-white py-6">
          <div className="homepage-container">
            <p className="text-editorial-meta mb-2 text-[11px] font-medium tracking-wider uppercase">
              Advertisement
            </p>
            <div className="mx-auto max-w-5xl max-sm:-mx-[clamp(16px,3vw,40px)]">
              <AnimatedAdBanner
                ads={horizontalAds}
                imageClassName="object-contain"
                sizes="(max-width: 1280px) 100vw, 64rem"
                fitToImage
                fallbackAspectRatio="16 / 5"
              />
            </div>
          </div>
        </div>
      )}

      <EditorsPicks articles={articles.slice(12, 20)} />

      <div id="categories">
        <WorldTopNews
          categoryData={worldTopNewsCategories}
          articles={articles.slice(0, 9)}
          ads={ads}
          magazines={magazines}
          projects={projects}
          reports={reports}
        />
      </div>
    </main>
  );
}
