import { getOverrideStore } from "./mock/overrides";
import { getRoleStore, permissionsOf } from "./mock/roles";
import { logSystemEvent } from "./audit";
import { professors } from "@/lib/mock-professors";
import faMessages from "../../../messages/fa.json";
import { PERMISSIONS } from "@/lib/permissions-registry";
import { canIn } from "@/lib/permissions";

const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";
const real = () => {
  throw new Error("API واقعی هنوز وصل نشده است.");
};

const DENIED = { ok: false, code: "forbidden", message: "شما اجازه‌ی این کار را ندارید." };

const DELEGABLE = Object.entries(PERMISSIONS)
  .filter(([, p]) => p.delegable)
  .map(([code, p]) => ({ code, label: p.label, hint: p.hint ?? "" }));

// مدیر باید «در محدوده‌ی همین استاد» دسترسی مدیریت داشته باشد
const canManage = (me, p) => canIn(me, "professor.manage", { facultyId: p.facultyKey, departmentId: p.groupKey });

// دسترسی پایه = آنچه نقش «استاد» می‌دهد
const baseCodes = () => permissionsOf(getRoleStore().roles.find((r) => r.id === "r-prof"));

/** قرارداد: GET /admin/professors/{slug}/access. اگر در محدوده‌ی کاربر نیست null (= ۴۰۴) */
export async function getProfessorAccess(me, slug) {
  if (!USE_MOCKS) return real();
  const p = professors.find((x) => x.slug === slug);
  if (!p || !canManage(me, p)) return null;

  const overrides = getOverrideStore().byProfessor[slug] ?? {};
  const base = baseCodes();
  return structuredClone({
    slug,
    fullName: p.fullName,
    faculty: faMessages.Faculty[p.facultyKey],
    department: faMessages.Group[p.groupKey],
    items: DELEGABLE.map((d) => {
      const effect = overrides[d.code];
      return {
        ...d,
        enabled: effect ? effect === "grant" : base.includes(d.code),
        isException: Boolean(effect),
        byRole: base.includes(d.code),
      };
    }),
  });
}

/** قرارداد: PUT /admin/professors/{slug}/access/{code}  body: { enabled } */
export async function setProfessorPermission(me, { slug, code, enabled }) {
  if (!USE_MOCKS) return real();
  const p = professors.find((x) => x.slug === slug);
  if (!p) return { ok: false, code: "not_found", message: "استاد پیدا نشد." };
  if (!canManage(me, p)) return DENIED;
  // مدیر فقط دسترسی‌های سطح استاد را می‌تواند تغییر بدهد، نه هر چیزی
  if (!PERMISSIONS[code]?.delegable) return DENIED;

  const store = getOverrideStore();
  const mine = (store.byProfessor[slug] ??= {});
  const wanted = Boolean(enabled);

  // اگر خواسته با نقش یکی است، استثنایی لازم نیست
  if (wanted === baseCodes().includes(code)) delete mine[code];
  else mine[code] = wanted ? "grant" : "deny";
  if (Object.keys(mine).length === 0) delete store.byProfessor[slug];

  logSystemEvent({
    actor: me.displayName,
    text: `دسترسی «${PERMISSIONS[code].label}» را برای ${p.fullName} ${wanted ? "فعال" : "غیرفعال"} کرد`,
    requires: "professor.view",
  });
  return { ok: true };
}