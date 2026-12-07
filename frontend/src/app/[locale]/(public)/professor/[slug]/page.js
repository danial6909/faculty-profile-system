import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { getPublicProfile, getSitemapEntries } from "@/lib/api/profile";
import { routing } from "@/i18n/routing";
import ProfileRenderer from "@/components/profile/profile-renderer";

export async function generateStaticParams() {
  const entries = await getSitemapEntries();
  return routing.locales.flatMap((locale) => entries.map((e) => ({ locale, slug: e.slug })));
}

export async function generateMetadata({ params }) {
  const { slug, locale } = await params;
  const profile = await getPublicProfile(slug, locale);
  if (!profile) return {};
  const { seo, identity } = profile;

  return {
    title: seo.title,
    description: seo.description,
    robots: seo.noindex ? { index: false, follow: false } : undefined,
    // canonical مخصوص همین صفحه (جایگزین canonical "/" به‌ارث‌رسیده از layout)
    alternates: {
      canonical: seo.canonicalUrl,
      languages: { fa: `/professor/${slug}`, en: `/en/professor/${slug}` },
    },
    openGraph: {
      title: identity.fullName,
      description: `${identity.rank.label} — ${identity.department.name}`,
      images: identity.avatarUrl ? [{ url: identity.avatarUrl }] : [],
    },
  };
}

export default async function ProfessorProfilePage({ params }) {
  const { slug, locale } = await params;
  setRequestLocale(locale);

  const profile = await getPublicProfile(slug, locale);
  if (!profile) notFound();

  const { identity, contact, seo } = profile;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: identity.fullName,
    jobTitle: identity.rank.label,
    affiliation: { "@type": "CollegeOrUniversity", name: identity.faculty.name },
    url: seo.canonicalUrl,
    ...(contact.email ? { email: contact.email } : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <ProfileRenderer profile={profile} />
    </>
  );
}