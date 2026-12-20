import { cache } from "react";
import { getTranslations } from "next-intl/server";
import { getPublicProfileMock, listSitemapEntriesMock } from "./mock/profile";
import { getPublishedDocument, getProfessorContext } from "./draft";
import { resolveProfile } from "@/lib/profile/resolve";
import { getProfAdminStore } from "./mock/professors-admin";

const isInactive = (slug) => Boolean(getProfAdminStore().inactive[slug]);
const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://profile.example.ac.ir";

async function getProfileTranslators(locale) {
  const ns = (namespace) => getTranslations({ locale, namespace });
  const [t, tTabs, tBio, tEdu, tTeach, tPubs, tSide, tFaculty, tGroup, tRank, tBadge, tRoom] = await Promise.all([
    ns("ProfileGenerated"),
    ns("Tabs"),
    ns("BioTab"),
    ns("EducationTab"),
    ns("TeachingTab"),
    ns("PublicationsTab"),
    ns("ProfileSidebar"),
    ns("Faculty"),
    ns("Group"),
    ns("Rank"),
    ns("Badge"),
    ns("RoomType"),
  ]);
  return { t, tTabs, tBio, tEdu, tTeach, tPubs, tSide, tFaculty, tGroup, tRank, tBadge, tRoom };
}

// Mock: اگر استاد چیزی منتشر کرده باشد، صفحه‌ی عمومی از همان نسخه‌ی منتشرشده ساخته می‌شود
// (در بک‌اند واقعی این کار را خود API می‌کند و شکل خروجی همین است)
async function buildFromPublished(slug, locale) {
  const published = await getPublishedDocument(slug);
  if (!published) return null;

  const ctx = await getProfessorContext();
  const { profile } = resolveProfile(published, locale, ctx);
  const hasEnglish = resolveProfile(published, "en", ctx).profile.menus.length > 0;
  const prefix = locale === "fa" ? "" : "/en";
  const { identity } = profile;

  return {
    ...profile,
    availableLocales: hasEnglish ? ["fa", "en"] : ["fa"],
    seo: {
      title: `${identity.fullName} | ${identity.faculty.name}`,
      description: identity.summary ?? `${identity.rank.label} — ${identity.department.name}`,
      noindex: locale === "en" && !hasEnglish,
      canonicalUrl: `${SITE_URL}${prefix}/professor/${slug}`,
    },
  };
}

/**
 * پروفایل عمومی یک استاد. اگر پیدا نشد null (در API واقعی: پاسخ 404).
 * @returns {Promise<import("./types").PublicProfile | null>}
 */
export const getPublicProfile = cache(async (slug, locale = "fa") => {
  if (USE_MOCKS) {
    if (isInactive(slug)) return null; // صفحه‌ی استاد غیرفعال ۴۰۴ می‌شود
    const fromPublished = await buildFromPublished(slug, locale);

    const tr = await getProfileTranslators(locale);
    return getPublicProfileMock(slug, locale, tr);
  }
  throw new Error("API واقعی هنوز وصل نشده است.");
});

/** فهرست استادهای قابل ثبت در sitemap (GET /public/sitemap-entries) */
export async function getSitemapEntries() {
  if (USE_MOCKS) {
    const entries = await listSitemapEntriesMock();
    return entries.filter((p) => !isInactive(p.slug)); // موتورهای جستجو صفحه‌ی غیرفعال را نمی‌بینند
  }
  throw new Error("API واقعی هنوز وصل نشده است.");
}