import { EMPTY_DOC } from "./rich-text-convert";
import { isHttpUrl, isOrcid } from "./validators";

// قواعد حل زبان (قرارداد v0.3، بخش ۴.۱): سند دوزبانه + یک زبان → PublicProfile تک‌زبانه.
// edit = true: برای ویرایشگر؛ هیچ‌چیز حذف نمی‌شود تا استاد بتواند خالی‌ها را پر کند.

export const BLOCK_LABELS = {
  heading: "عنوان",
  rich_text: "متن",
  education_list: "سوابق تحصیلی",
  executive_roles_list: "سوابق اجرایی",
  teaching_list: "دروس",
  publication_list: "فهرست مقالات",
  gallery: "گالری",
};

const FIELD_LABELS = {
  degree: "مدرک",
  field: "رشته",
  institution: "دانشگاه",
  title: "عنوان",
  organization: "سازمان",
  level: "مقطع",
};

const text = (value, locale) => (value?.[locale] ?? "").trim();

function hasDocContent(node) {
  if (!node) return false;
  if (node.type === "text") return Boolean(node.text?.trim());
  return (node.content ?? []).some(hasDocContent);
}

function resolveList(
  items = [],
  locale,
  { required, optional = [], plain = [] },
  edit,
) {
  const notes = [];
  const out = [];

  items.forEach((item, i) => {
    const resolved = {};
    let missingKey = null;
    for (const key of required) {
      const value = text(item[key], locale);
      resolved[key] = value;
      if (!value && !missingKey) missingKey = key;
    }
    if (missingKey && !edit) {
      notes.push(`آیتم ${i + 1} (${FIELD_LABELS[missingKey] ?? missingKey})`);
      return; // این آیتم کنار گذاشته می‌شود
    }
    for (const key of optional)
      resolved[key] = text(item[key], locale) || (edit ? "" : null);
    for (const key of plain) resolved[key] = item[key] ?? null;
    out.push(resolved);
  });

  return { items: out, notes };
}

function listBlock(data, locale, spec, edit) {
  const { items, notes } = resolveList(data.items, locale, spec, edit);
  return { data: items.length > 0 || edit ? { items } : null, notes };
}

// هر resolver: (داده‌ی دوزبانه، زبان، ctx، edit) → { data: تک‌زبانه | null, notes, silent? }
export const RESOLVERS = {
  heading(data, locale, ctx, edit) {
    const value = text(data.text, locale);
    return {
      data: value || edit ? { level: data.level ?? 2, text: value } : null,
      notes: [],
    };
  },

  rich_text(data, locale, ctx, edit) {
    const doc = data.doc?.[locale];
    if (edit) return { data: { doc: doc ?? EMPTY_DOC }, notes: [] };
    return { data: hasDocContent(doc) ? { doc } : null, notes: [] };
  },

  education_list: (data, locale, ctx, edit) =>
    listBlock(
      data,
      locale,
      {
        required: ["degree", "field", "institution"],
        plain: ["startYear", "endYear"],
      },
      edit,
    ),

  executive_roles_list: (data, locale, ctx, edit) =>
    listBlock(
      data,
      locale,
      { required: ["title", "organization"], plain: ["startYear", "endYear"] },
      edit,
    ),

  teaching_list: (data, locale, ctx, edit) =>
    listBlock(
      data,
      locale,
      { required: ["title", "level"], optional: ["term", "institution"] },
      edit,
    ),

  gallery(data, locale, ctx, edit) {
    const items = (data.items ?? []).map((img) => ({
      mediaId: img.mediaId,
      url: img.url,
      alt: text(img.alt, locale),
    }));
    return { data: items.length > 0 || edit ? { items } : null, notes: [] };
  },

  // مقالات از جدول انتشارات می‌آیند و ترجمه‌ای ندارند
  publication_list(data, locale, ctx, edit) {
    const { types, yearFrom, yearTo, limit = 10 } = data.filter ?? {};
    let items = (ctx.publications ?? []).filter(
      (p) =>
        (!types || types.includes(p.venueType)) &&
        (!yearFrom || p.year >= yearFrom) &&
        (!yearTo || p.year <= yearTo),
    );
    items = [...items]
      .sort((a, b) =>
        data.sort === "citations"
          ? (b.citationsCount ?? 0) - (a.citationsCount ?? 0)
          : b.year - a.year,
      )
      .slice(0, limit);
    return {
      data: items.length > 0 || edit ? { ...data, items } : null,
      notes: [],
      silent: true,
    };
  },
};

function resolveBlocks(blocks = [], locale, ctx, where, notes, edit) {
  const out = [];
  for (const block of blocks) {
    const resolver = RESOLVERS[block.type];
    if (!resolver) continue; // نوع ناشناخته نادیده گرفته می‌شود (طبق قرارداد)

    const result = resolver(block.data, locale, ctx, edit);
    const label = BLOCK_LABELS[block.type] ?? block.type;

    if (!result.data && !result.silent)
      notes.push(`${where} ← «${label}»: ترجمه ندارد و نمایش داده نمی‌شود`);
    if (result.data)
      out.push({ id: block.id, type: block.type, data: result.data });
    for (const note of result.notes)
      notes.push(`${where} ← «${label}»: ${note} ترجمه ندارد`);
  }
  return out;
}

// پیوندها: در صفحه‌ی عمومی فقط مقدارهای معتبر؛ در ویرایشگر مقدار خام تا خطا دیده شود
const LINK_KEYS = ["orcid", "scholar", "github", "researchgate", "website"];
function cleanLinks(links = {}, edit) {
  if (edit) return links;
  const out = {};
  for (const key of LINK_KEYS) {
    const value = (links[key] ?? "").trim();
    out[key] =
      value && (key === "orcid" ? isOrcid(value) : isHttpUrl(value))
        ? value
        : null;
  }
  return out;
}

/**
 * @returns {{ profile: object, notes: string[] }}  profile همان شکل PublicProfile است
 */
export function resolveProfile(doc, locale, ctx, { edit = false } = {}) {
  const notes = [];
  const opt = (value) => text(value, locale) || (edit ? "" : null); // در ویرایش "" می‌ماند تا کادر ویرایش داشته باشد

  const menus = [];
  [...doc.menus]
    .sort((a, b) => a.order - b.order)
    .forEach((menu, i) => {
      const where = `منوی «${text(menu.title, "fa") || `منو ${i + 1}`}»`;
      const title = text(menu.title, locale);
      if (!title && !edit) {
        notes.push(`${where}: عنوان ترجمه ندارد و کل منو نمایش داده نمی‌شود`);
        return;
      }
      const blocks = resolveBlocks(
        menu.blocks,
        locale,
        ctx,
        where,
        notes,
        edit,
      );
      if (blocks.length === 0 && !edit) {
        notes.push(`${where}: هیچ بلوک قابل‌نمایشی ندارد و نمایش داده نمی‌شود`);
        return;
      }
      menus.push({ key: menu.key, title, order: menu.order, blocks });
    });

  const sidebar = resolveBlocks(
    doc.sidebar,
    locale,
    ctx,
    "سایدبار",
    notes,
    edit,
  );
  const { identity, contact } = doc;

  const profile = {
    id: ctx.slug,
    slug: ctx.slug,
    subdomain: ctx.slug,
    locale,
    availableLocales: ["fa", "en"],
    fallbackUsed: false,
    schemaVersion: doc.schemaVersion,
    seo: {
      title: text(identity.fullName, locale),
      description: "",
      noindex: false,
      canonicalUrl: "",
    },
    identity: {
      fullName: text(identity.fullName, locale),
      rank: { key: ctx.rank.key, label: ctx.rank.label[locale] },
      faculty: { id: ctx.faculty.id, name: ctx.faculty.name[locale] },
      department: { id: ctx.department.id, name: ctx.department.name[locale] },
      positionTitle: opt(identity.positionTitle),
      summary: opt(identity.summary),
      interests: identity.interests?.[locale] ?? [],
      // اگر استاد تصویر را تغییر یا حذف کرده، مقدار سند ملاک است (null = بدون تصویر)
      avatarUrl:
        identity.avatarUrl !== undefined ? identity.avatarUrl : ctx.avatarUrl,
    },
    theme: doc.theme,
    contact: {
      email:
        contact.email?.visibility === "public" && contact.email.value
          ? contact.email.value
          : null,
      phone:
        contact.phone?.visibility === "public" && contact.phone.value
          ? contact.phone.value
          : null,
      officeLabel: text(contact.officeLabel, locale) || (edit ? "" : null),
      officeHours: contact.officeHours ?? [],
      links: cleanLinks(contact.links, edit),
    },
    stats: ctx.stats,
    menus,
    sidebar,
    acceptingStudents: {
      value: Boolean(doc.acceptingStudents?.value),
      text: text(doc.acceptingStudents?.text, locale) || (edit ? "" : null),
    },
    // فقط برای ویرایشگر: مقدار خام ایمیل/تلفن (حتی اگر خصوصی‌اند) تا استاد بتواند وارد کند
    draft: edit ? { email: contact.email, phone: contact.phone } : null,
  };

  return { profile, notes };
}
