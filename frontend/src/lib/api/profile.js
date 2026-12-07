import { cache } from "react";
import { getTranslations } from "next-intl/server";
import { getPublicProfileMock, listSitemapEntriesMock } from "./mock/profile";

const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";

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

/**
 * پروفایل عمومی یک استاد. اگر پیدا نشد null (در API واقعی: پاسخ 404).
 * @returns {Promise<import("./types").PublicProfile | null>}
 */
export const getPublicProfile = cache(async (slug, locale = "fa") => {
  if (USE_MOCKS) {
    const tr = await getProfileTranslators(locale);
    return getPublicProfileMock(slug, locale, tr);
  }
  throw new Error("API واقعی هنوز وصل نشده است.");
});

/** فهرست استادهای قابل ثبت در sitemap (GET /public/sitemap-entries) */
export async function getSitemapEntries() {
  if (USE_MOCKS) return listSitemapEntriesMock();
  throw new Error("API واقعی هنوز وصل نشده است.");
}