import { professors } from "@/lib/mock-professors";
import { ACCEPTING_BADGES } from "./professors";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://profile.example.ac.ir";

// --- کمکی‌های ساخت سند Tiptap/ProseMirror (قالب rich_text در قرارداد) ---
const paragraph = (value) => ({ type: "paragraph", content: [{ type: "text", text: value }] });
const bulletList = (items) => ({
  type: "bulletList",
  content: items.map((item) => ({ type: "listItem", content: [paragraph(item)] })),
});
const doc = (...content) => ({ type: "doc", content });

const VENUES = ["IEEE Transactions", "Elsevier Journal", "Springer Nature", "ACM Computing Surveys"];

/**
 * ساخت PublicProfile با شکل قرارداد از روی داده‌ی Mock.
 * tr = { t, tTabs, tBio, tEdu, tTeach, tPubs, tSide, tFaculty, tGroup, tRank, tBadge, tRoom }
 * اگر استاد نبود null برمی‌گرداند (در API واقعی معادل 404).
 */
export function getPublicProfileMock(slug, locale, tr) {
  const base = professors.find((p) => p.slug === slug);
  if (!base) return null;

  const { t, tTabs, tBio, tEdu, tTeach, tPubs, tSide, tFaculty, tGroup, tRank, tBadge, tRoom } = tr;
  const idx = professors.indexOf(base);
  const interests = base.interests;

  const fullName = locale === "fa" ? base.fullName : base.fullNameEn;
  const facultyName = tFaculty(base.facultyKey);
  const groupName = tGroup(base.groupKey);
  const rankLabel = tRank(base.rank);

  // فقط برای متن خلاصه (فرمت عدد در متن)
  const fmt = (n) => new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US").format(n);
  const interestsList = new Intl.ListFormat(locale === "fa" ? "fa" : "en", {
    style: "long",
    type: "conjunction",
  }).format(interests);
  const summary = t("summary", {
    rankLevel: t(base.rank === "full" ? "rankLevelSenior" : "rankLevelActive"),
    interests: interestsList,
    years: fmt(10 + idx * 2),
    projects: fmt(4 + (idx % 3) * 3),
  });

  // شناسه‌ی پایدار بلوک‌ها (در API واقعی ویرایشگر می‌سازد)
  let n = 0;
  const id = () => `blk_${slug}_${++n}`;
  const heading = (value, level = 2) => ({ id: id(), type: "heading", data: { level, text: value } });

  const publications = interests
    .concat(interests[0])
    .slice(0, 4)
    .map((interest, i) => ({
      id: `pub_${slug}_${i + 1}`,
      title: i % 2 === 0 ? `A Study on ${interest} Applications` : `Advances in ${interest}: A Comprehensive Review`,
      titleEn: null,
      authors: [{ name: fullName, isOwner: true }],
      venue: VENUES[i % VENUES.length],
      venueType: "journal",
      year: 2024 - i,
      volume: null,
      issue: null,
      pages: null,
      doi: `10.1109/EXAMPLE.${2024 - i}.${1000 + idx * 7 + i}`,
      url: null,
      abstract: null,
      keywords: [interest],
      citationsCount: Math.max(8, Math.round(base.citationsCount / (i + 4))),
      openAccess: i % 2 === 0,
      fileId: null,
      status: "published",
    }));

  return {
    id: base.slug,
    slug: base.slug,
    subdomain: base.slug,
    locale,
    availableLocales: ["fa", "en"],
    fallbackUsed: false,
    schemaVersion: 1,
    versionNo: 1,
    publishedAt: "2026-11-01T00:00:00Z",

    seo: {
      title: `${fullName} | ${facultyName}`,
      description: `${rankLabel} ${facultyName} — ${groupName}. ${interests.join(", ")}.`,
      noindex: false,
      canonicalUrl: `${SITE_URL}${locale === "fa" ? "" : "/en"}/professor/${base.slug}`,
    },

    identity: {
      fullName,
      rank: { key: base.rank, label: rankLabel },
      faculty: { id: base.facultyKey, name: facultyName },
      department: { id: base.groupKey, name: groupName },
      positionTitle: t("positionChip", { group: groupName }),
      summary,
      avatarUrl: `https://i.pravatar.cc/240?img=${base.avatarSeed}`,
    },

    theme: { templateKey: "classic", primaryColor: base.themeColor, secondaryColor: "#0D9488", fontKey: "vazirmatn" },

    contact: {
      email: null, // فقط اگر استاد عمومی کرده باشد
      phone: null,
      officeLabel: `${tRoom(base.room.type)} ${fmt(base.room.number)}`,
      officeHours: [
        { day: "mon", from: "10:00", to: "12:00" },
        { day: "wed", from: "14:00", to: "16:00" },
      ],
      links: { orcid: "0000-0002-1234-5678", scholar: null, github: null, researchgate: null, website: null },
    },

    // آمار واقعی از انتشارات؛ H-Index هنوز نداریم
    stats: { articlesCount: base.articlesCount, citationsCount: base.citationsCount, hIndex: null },

    menus: [
      {
        key: "about",
        title: tTabs("bio"),
        order: 1,
        blocks: [
          heading(tBio("aboutTitle")),
          { id: id(), type: "rich_text", data: { doc: doc(paragraph(summary)) } },
          heading(tBio("researchAreasTitle")),
          { id: id(), type: "rich_text", data: { doc: doc(bulletList(interests)) } },
        ],
      },
      {
        key: "education",
        title: tTabs("education"),
        order: 2,
        blocks: [
          heading(tEdu("educationTitle")),
          {
            id: id(),
            type: "education_list",
            data: {
              items: [
                {
                  degree: t("degree.phd"),
                  field: interests[0],
                  institution: idx % 2 === 0 ? t("institution.sharif") : t("institution.tehran"),
                  startYear: 2011,
                  endYear: 2015,
                },
                {
                  degree: t("degree.msc"),
                  field: interests[1] ?? interests[0],
                  institution: t("institution.amirkabir"),
                  startYear: 2008,
                  endYear: 2011,
                },
                {
                  degree: t("degree.bsc"),
                  field: facultyName,
                  institution: t("institution.isfahan"),
                  startYear: 2004,
                  endYear: 2008,
                },
              ],
            },
          },
          heading(tEdu("executiveTitle")),
          {
            id: id(),
            type: "executive_roles_list",
            data: {
              items: [
                { title: t("role.groupDirector", { group: groupName }), organization: facultyName, startYear: 2021, endYear: null },
                { title: t("role.researchDeputy"), organization: facultyName, startYear: 2018, endYear: 2021 },
              ],
            },
          },
        ],
      },
      {
        key: "teaching",
        title: tTabs("teaching"),
        order: 3,
        blocks: [
          heading(tTeach("title")),
          {
            id: id(),
            type: "teaching_list",
            data: {
              items: interests.map((interest, i) => ({
                title: t("course.advanced", { topic: interest }),
                level: i === 0 ? t("level.gradPhd") : i === 1 ? t("level.grad") : t("level.undergrad"),
                term: i === 0 ? t("term.current") : `${1401 + i} - ${1402 + i}`,
                institution: null,
              })),
            },
          },
        ],
      },
      {
        key: "publications",
        title: tTabs("publications"),
        order: 4,
        blocks: [
          heading(tPubs("title")),
          // در PublicProfile بک‌اند items را هم پر می‌کند (resolved)
          { id: id(), type: "publication_list", data: { filter: { limit: 10 }, sort: "year", items: publications } },
        ],
      },
    ],

    sidebar: [
      heading(tSide("currentCoursesTitle"), 3),
      {
        id: id(),
        type: "teaching_list",
        data: {
          items: [
            { title: t("course.advanced", { topic: interests[0] }), level: t("level.gradPhd"), term: t("time.satMorning"), institution: null },
            { title: t("course.fundamentals", { topic: interests[1] ?? interests[0] }), level: t("level.grad"), term: t("time.monAfternoon"), institution: null },
          ],
        },
      },
      heading(tSide("galleryTitle"), 3),
      {
        id: id(),
        type: "gallery",
        data: {
          items: [0, 1, 2].map((i) => ({
            mediaId: `media_${slug}_${i}`,
            url: `https://picsum.photos/seed/${base.slug}-${i}/480/360`,
            alt: `${fullName} ${i + 1}`,
          })),
        },
      },
    ],

    acceptingStudents: {
      value: ACCEPTING_BADGES.has(base.badgeKey),
      text: base.badgeKey ? tBadge(base.badgeKey) : null,
    },
  };
}

// برای sitemap.js (قرارداد: GET /public/sitemap-entries)
export function listSitemapEntriesMock() {
  return professors.map((p) => ({
    slug: p.slug,
    subdomain: p.slug,
    locales: ["fa", "en"],
    updatedAt: "2026-11-01T00:00:00Z",
  }));
}