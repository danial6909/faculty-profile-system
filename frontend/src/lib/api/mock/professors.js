import { professors, formatNumber } from "@/lib/mock-professors";
import { getProfAdminStore } from "./professors-admin";
// نرمال‌سازی فارسی (کاری که بک‌اند واقعی هم باید بکند):
// ي→ی، ك→ک، حذف نیم‌فاصله، تبدیل ارقام فارسی/عربی به لاتین، حروف کوچک
function normalize(text) {
  return String(text ?? "")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\u200c/g, "")
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .toLowerCase()
    .trim();
}

// فقط در Mock: کدام اساتید «پذیرش دانشجو» دارند (در بک‌اند واقعی یک فیلد است)
export const ACCEPTING_BADGES = new Set(["hMohammadi", "mSoleimani", "aRezaei", "sKazemi"]);

function toCard(p, locale, t) {
  return {
    id: p.slug,
    slug: p.slug,
    fullName: locale === "fa" ? p.fullName : p.fullNameEn,
    rank: { key: p.rank, label: t.tRank(p.rank) },
    faculty: { id: p.facultyKey, name: t.tFaculty(p.facultyKey) },
    department: { id: p.groupKey, name: t.tGroup(p.groupKey) },
    avatarUrl: `https://i.pravatar.cc/240?img=${p.avatarSeed}`,
    interests: p.interests,
    stats: { articlesCount: p.articlesCount, citationsCount: p.citationsCount }, // عدد خام
    acceptingStudents: ACCEPTING_BADGES.has(p.badgeKey),
    badgeText: p.badgeKey ? t.tBadge(p.badgeKey) : null,
    roomLabel: `${t.tRoom(p.room.type)} ${formatNumber(p.room.number, locale)}`,
    themeColor: p.themeColor,
    url: `/professor/${p.slug}`,
  };
}

export function listProfessorsMock(params, t) {
  const {
    locale = "fa",
    q = "",
    facultyId,
    departmentId,
    rankId,
    acceptingStudents,
    sort = "citations",
    page = 1,
    pageSize = 6,
  } = params;

   const { inactive } = getProfAdminStore();
  let list = professors
    .filter((p) => !inactive[p.slug]) // استاد غیرفعال در سایت عمومی نمایش داده نمی‌شود
    .map((p) => ({ raw: p, card: toCard(p, locale, t) }));

  const needle = normalize(q);
  if (needle) {
    list = list.filter(({ card }) =>
      [card.fullName, card.faculty.name, card.department.name, ...card.interests].some((field) =>
        normalize(field).includes(needle),
      ),
    );
  }
  if (facultyId) list = list.filter(({ card }) => card.faculty.id === facultyId);
  if (departmentId) list = list.filter(({ card }) => card.department.id === departmentId);
  if (rankId) list = list.filter(({ card }) => card.rank.key === rankId);
  if (acceptingStudents) list = list.filter(({ card }) => card.acceptingStudents);

  list.sort((a, b) => {
    if (sort === "citations") return (b.card.stats.citationsCount ?? 0) - (a.card.stats.citationsCount ?? 0);
    if (sort === "articles") return (b.card.stats.articlesCount ?? 0) - (a.card.stats.articlesCount ?? 0);
    return a.card.fullName.localeCompare(b.card.fullName, locale); // sort=name
  });

  const total = list.length;
  const start = (page - 1) * pageSize;
  const items = list.slice(start, start + pageSize).map(({ card }) => card);

  return { items, page, pageSize, total };
}

// فهرست دانشکده‌ها با گروه‌هایشان (برای فیلتر). در Mock از روی داده اساتید ساخته می‌شود.
export function listFacultiesMock(t) {
  const map = new Map();
  for (const p of professors) {
    if (!map.has(p.facultyKey)) {
      map.set(p.facultyKey, { id: p.facultyKey, name: t.tFaculty(p.facultyKey), slug: p.facultyKey, departments: [] });
    }
    const faculty = map.get(p.facultyKey);
    if (!faculty.departments.some((d) => d.id === p.groupKey)) {
      faculty.departments.push({ id: p.groupKey, name: t.tGroup(p.groupKey), slug: p.groupKey });
    }
  }
  return [...map.values()];
}