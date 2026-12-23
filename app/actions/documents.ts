"use server";

import { getCeoProfilesPaginated, type PaginatedCeoProfiles } from "@/services/api/ceo-profiles";
import {
  getCompanyProfilesPaginated,
  type PaginatedCompanyProfiles,
} from "@/services/api/company-profiles";
import { getPostNewslettersPaginated, type PaginatedNewsletters } from "@/services/api/newsletters";

export async function fetchMoreCeoProfiles(
  page: number,
  pageSize: number
): Promise<PaginatedCeoProfiles> {
  return getCeoProfilesPaginated(page, pageSize);
}

export async function fetchMoreCompanyProfiles(
  page: number,
  pageSize: number
): Promise<PaginatedCompanyProfiles> {
  return getCompanyProfilesPaginated(page, pageSize);
}

export async function fetchMoreNewsletters(
  page: number,
  pageSize: number,
  categorySlug?: string
): Promise<PaginatedNewsletters> {
  return getPostNewslettersPaginated(page, pageSize, categorySlug);
}
