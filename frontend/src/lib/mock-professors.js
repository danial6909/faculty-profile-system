// داده‌ی خام Mock — فقط منبع داده برای src/lib/api/mock/*.
// صفحه‌ها مستقیم از این فایل نمی‌خوانند؛ از src/lib/api/* استفاده می‌کنند.
// وقتی بک‌اند واقعی وصل شد و USE_MOCKS خاموش شد، این فایل حذف می‌شود.

export function formatNumber(value, locale, { plus = false } = {}) {
  const formatted = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US").format(value);
  return plus ? `${formatted}+` : formatted;
}

const RESEARCH_FIELDS = {
  fa: ["هوش مصنوعی", "بیوتکنولوژی", "اقتصاد دیجیتال", "نانوفناوری", "مهندسی نرم‌افزار"],
  en: ["Artificial Intelligence", "Biotechnology", "Digital Economy", "Nanotechnology", "Software Engineering"],
};

export function getResearchFields(locale) {
  return RESEARCH_FIELDS[locale] ?? RESEARCH_FIELDS.fa;
}

export const homeStats = [
  { key: "faculties", value: 12, icon: "building" },
  { key: "labs", value: 48, icon: "flask" },
  { key: "articles", value: 3400, plus: true, icon: "book" },
  { key: "activeFaculty", value: 184, icon: "users" },
];

export const professors = [
  {
    slug: "h-mohammadi",
    fullName: "دکتر حسین محمدی",
    fullNameEn: "Dr. Hossein Mohammadi",
    rank: "assistant",
    facultyKey: "computerEngineering",
    groupKey: "digitalSystems",
    avatarSeed: 12,
    themeColor: "#0F2B48",
    articlesCount: 24,
    citationsCount: 890,
    interests: ["Hardware Security", "Edge Computing", "IoT"],
    room: { type: "office", number: 203 },
    badgeKey: "hMohammadi",
    badgeTone: "secondary",
  },
  {
    slug: "m-soleimani",
    fullName: "دکتر مریم سلیمانی",
    fullNameEn: "Dr. Maryam Soleimani",
    rank: "associate",
    facultyKey: "medicineBiotech",
    groupKey: "biotechnology",
    avatarSeed: 47,
    themeColor: "#0D9488",
    articlesCount: 45,
    citationsCount: 2100,
    interests: ["Bioinformatics", "Genetic Engineering", "CRISPR"],
    room: { type: "lab", number: 3 },
    badgeKey: "mSoleimani",
    badgeTone: "secondary",
  },
  {
    slug: "a-rezaei",
    fullName: "دکتر علیرضا رضایی",
    fullNameEn: "Dr. Alireza Rezaei",
    rank: "full",
    facultyKey: "computerEngineering",
    groupKey: "aiRobotics",
    avatarSeed: 33,
    themeColor: "#D97706",
    articlesCount: 78,
    citationsCount: 4250,
    interests: ["Neural Networks", "Computer Vision", "Deep Learning"],
    room: { type: "office", number: 408 },
    badgeKey: "aRezaei",
    badgeTone: "primary",
  },
  {
    slug: "n-parsa",
    fullName: "دکتر نیلوفر پارسا",
    fullNameEn: "Dr. Niloofar Parsa",
    rank: "assistant",
    facultyKey: "basicSciences",
    groupKey: "dataScience",
    avatarSeed: 21,
    themeColor: "#0F2B48",
    articlesCount: 21,
    citationsCount: 940,
    interests: ["Health Data", "High-dim Analysis", "Biostatistics"],
    room: { type: "office", number: 305 },
    badgeKey: null,
    badgeTone: null,
  },
  {
    slug: "m-abbasi",
    fullName: "دکتر محمدرضا عباسی",
    fullNameEn: "Dr. Mohammadreza Abbasi",
    rank: "associate",
    facultyKey: "electricalEngineering",
    groupKey: "fluidDynamics",
    avatarSeed: 15,
    themeColor: "#0D9488",
    articlesCount: 38,
    citationsCount: 1650,
    interests: ["Renewable Energy", "Turbulence Modeling", "CFD Simulation"],
    room: { type: "office", number: 114 },
    badgeKey: "mAbbasi",
    badgeTone: "tertiary",
  },
  {
    slug: "s-kazemi",
    fullName: "دکتر سارا کاظمی",
    fullNameEn: "Dr. Sara Kazemi",
    rank: "full",
    facultyKey: "managementEconomics",
    groupKey: "financialEconomics",
    avatarSeed: 5,
    themeColor: "#D97706",
    articlesCount: 62,
    citationsCount: 3100,
    interests: ["Decision Science", "Fintech", "Behavioral Economics"],
    room: { type: "office", number: 510 },
    badgeKey: "sKazemi",
    badgeTone: "secondary",
  },
];