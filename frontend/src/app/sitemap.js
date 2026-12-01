import { getSitemapEntries } from "@/lib/api/profile";
import { routing } from "@/i18n/routing";

const localePrefix = (locale) => (locale === routing.defaultLocale ? "" : `/${locale}`);

export default async function sitemap() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://profile.example.ac.ir";
  const entries = [];
  const professors = await getSitemapEntries();

  for (const locale of routing.locales) {
    const prefix = localePrefix(locale);

    ["", "/faculties", "/journals", "/guide", "/about"].forEach((path) => {
      entries.push({
        url: `${siteUrl}${prefix}${path}`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: path === "" ? 1 : 0.6,
      });
    });

    professors
      .filter((p) => p.locales.includes(locale))
      .forEach((p) => {
        entries.push({
          url: `${siteUrl}${prefix}/professor/${p.slug}`,
          lastModified: new Date(p.updatedAt),
          changeFrequency: "weekly",
          priority: 0.8,
        });
      });
  }

  return entries;
}