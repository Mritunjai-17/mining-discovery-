export interface StrapiImageFormat {
  url: string;
  width: number;
  height: number;
}

export interface StrapiImage {
  id: number;
  documentId: string;
  url: string;
  formats?: {
    large?: StrapiImageFormat;
    medium?: StrapiImageFormat;
    small?: StrapiImageFormat;
    thumbnail?: StrapiImageFormat;
  };
  alternativeText?: string;
  width: number;
  height: number;
}

export interface StrapiNewsCategory {
  id: number;
  documentId: string;
  category: string;
  slug: string;
}

export interface StrapiNewsSection {
  id: number;
  documentId: string;
  title: string;
  short_description: string | null;
  author: string | null;
  publish_on: string | null;
  sponsoredPost: boolean | null;
  mailSent: boolean;
  image: StrapiImage | null;
  news_categories: StrapiNewsCategory[];
  description: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface StrapiPaginationMeta {
  page: number;
  pageSize: number;
  pageCount: number;
  total: number;
}

export interface StrapiProject {
  id: number;
  documentId: string;
  project_title: string;
  shortDescription: string | null;
  author: string | null;
  project_image: StrapiImage | null;
  createdAt: string;
  publishedAt: string | null;
}

export interface StrapiNewsletterCategory {
  id: number;
  documentId: string;
  name: string;
  slug: string;
  coverImage: StrapiImage | null;
}

export interface StrapiPostNewsletter {
  id: number;
  documentId: string;
  title: string;
  description: string | null;
  coverImage: StrapiImage | null;
  pdfFile: { url: string } | null;
  newsletter_category: StrapiNewsletterCategory | null;
  createdAt: string;
  publishedAt: string | null;
}

export interface StrapiAdvertisement {
  id: number;
  documentId: string;
  ads_image: StrapiImage | null;
  alt_text: string | null;
  ad_url: string | null;
  vertical_banner: boolean | null;
}

export interface StrapiMagazine {
  id: number;
  documentId: string;
  Title: string;
  Slug: string;
  Description: string | null;
  coverImage: StrapiImage | null;
  publishDate: string | null;
  buttonText: string | null;
  buttonLink: string | null;
  pdf: StrapiImage | null;
  features: string | null;
  createdAt: string;
  publishedAt: string | null;
}

export interface StrapiReport {
  id: number;
  documentId: string;
  title: string;
  shortDescription: string | null;
  author: string | null;
  reports_image: StrapiImage | null;
  createdAt: string;
  publishedAt: string | null;
}

export interface StrapiCompanyProfile {
  id: number;
  documentId: string;
  title: string;
  shortDescription: string | null;
  companyPdf: Array<{ id: number; url: string; name: string }>;
  cover_image: StrapiImage[];
  createdAt: string;
  publishedAt: string | null;
}

export interface StrapiCeoProfile {
  id: number;
  documentId: string;
  name: string;
  designation: string;
  shortDescription: string | null;
  ceo_image: StrapiImage | null;
  ceo_pdf: Array<{ id: number; url: string; name: string }>;
  cover_image: StrapiImage[];
  createdAt: string;
  publishedAt: string | null;
}

export interface StrapiCollectionResponse<T> {
  data: T[];
  meta: {
    pagination: StrapiPaginationMeta;
  };
}
