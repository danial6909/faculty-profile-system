import { getOrgStore } from "./mock/org";
import { professors } from "@/lib/mock-professors";
import { canIn } from "@/lib/permissions";
import { normalizeText } from "@/lib/text";
import { validateOrgNames } from "@/lib/org/validate";

const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";
const real = () => {
  throw new Error("API واقعی هنوز وصل نشده است.");
};

const DENIED = { ok: false, code: "forbidden", message: "شما اجازه‌ی این کار را ندارید." };

// دانشکده: فقط سراسری. گروه: محدوده‌ی «دانشکده‌ی والد» چک می‌شود.
const canFaculty = (me) => canIn(me, "structure.faculty.manage");
const canDept = (me, facultyId) => canIn(me, "structure.department.manage", { facultyId });

const clean = (v) => String(v ?? "").replace(/\s+/g, " ").trim();
const sameName = (a, b) => normalizeText(a.fa) === normalizeText(b.fa) || normalizeText(a.en) === normalizeText(b.en);

// در Mock تعداد استاد از فهرست نمایشی می‌آید (با بک‌اند: COUNT روی جدول professors)
const countByFaculty = (id) => professors.filter((p) => p.facultyKey === id).length;
const countByDepartment = (id) => professors.filter((p) => p.groupKey === id).length;

/** قرارداد: GET /org/faculties ← فقط دانشکده‌های داخل محدوده‌ی کاربر */
export async function listOrganization(me) {
  if (!USE_MOCKS) return real();
  const { faculties, departments } = getOrgStore();
  return structuredClone({
    canCreateFaculty: canFaculty(me),
    faculties: faculties
      .filter((f) => canDept(me, f.id))
      .map((f) => ({
        ...f,
        professorCount: countByFaculty(f.id),
        canEdit: canFaculty(me),
        departments: departments
          .filter((d) => d.facultyId === f.id)
          .map((d) => ({ ...d, professorCount: countByDepartment(d.id) })),
      })),
  });
}

/** قرارداد: POST /org/faculties | PATCH /org/faculties/{id} */
export async function saveFaculty(me, { id, fa, en }) {
  if (!USE_MOCKS) return real();
  if (!canFaculty(me)) return DENIED;

  const name = { fa: clean(fa), en: clean(en) };
  const errors = validateOrgNames(name);
  if (Object.keys(errors).length > 0) return { ok: false, code: "validation_error", errors };

  const store = getOrgStore();
  const existing = id ? store.faculties.find((f) => f.id === id) : null;
  if (id && !existing) return { ok: false, code: "not_found", message: "دانشکده پیدا نشد." };
  if (store.faculties.some((f) => f.id !== id && sameName(f.name, name))) {
    return { ok: false, code: "duplicate", errors: { fa: "دانشکده‌ای با این نام قبلاً ثبت شده است." } };
  }

  if (existing) {
    existing.name = name;
    return { ok: true, item: structuredClone(existing) };
  }
  store.seq += 1;
  const item = { id: `fac_${store.seq}`, name };
  store.faculties.push(item);
  return { ok: true, item: structuredClone(item) };
}

/** قرارداد: DELETE /org/faculties/{id} ← 409 اگر گروه یا استاد دارد */
export async function deleteFaculty(me, id) {
  if (!USE_MOCKS) return real();
  if (!canFaculty(me)) return DENIED;

  const store = getOrgStore();
  const faculty = store.faculties.find((f) => f.id === id);
  if (!faculty) return { ok: false, code: "not_found", message: "دانشکده پیدا نشد." };

  const deps = store.departments.filter((d) => d.facultyId === id).length;
  if (deps > 0) {
    return { ok: false, code: "conflict", message: `این دانشکده ${deps} گروه آموزشی دارد. ابتدا گروه‌ها را حذف کنید.` };
  }
  if (countByFaculty(id) > 0) {
    return { ok: false, code: "conflict", message: "این دانشکده استاد دارد و حذف نمی‌شود." };
  }
  store.faculties = store.faculties.filter((f) => f.id !== id);
  return { ok: true, name: faculty.name.fa };
}

/** قرارداد: POST /org/faculties/{id}/departments | PATCH /org/departments/{id} */
export async function saveDepartment(me, { id, facultyId, fa, en }) {
  if (!USE_MOCKS) return real();

  const store = getOrgStore();
  const existing = id ? store.departments.find((d) => d.id === id) : null;
  if (id && !existing) return { ok: false, code: "not_found", message: "گروه پیدا نشد." };

  // در ویرایش، دانشکده‌ی گروه عوض نمی‌شود (جابه‌جایی نیاز به دسترسی روی دو دانشکده دارد)
  const parentId = existing ? existing.facultyId : facultyId;
  if (!store.faculties.some((f) => f.id === parentId)) {
    return { ok: false, code: "not_found", message: "دانشکده پیدا نشد." };
  }
  if (!canDept(me, parentId)) return DENIED;

  const name = { fa: clean(fa), en: clean(en) };
  const errors = validateOrgNames(name);
  if (Object.keys(errors).length > 0) return { ok: false, code: "validation_error", errors };

  // یکتایی نام فقط داخل همان دانشکده
  const siblings = store.departments.filter((d) => d.facultyId === parentId && d.id !== id);
  if (siblings.some((d) => sameName(d.name, name))) {
    return { ok: false, code: "duplicate", errors: { fa: "گروهی با این نام در این دانشکده هست." } };
  }

  if (existing) {
    existing.name = name;
    return { ok: true, item: structuredClone(existing) };
  }
  store.seq += 1;
  const item = { id: `dep_${store.seq}`, facultyId: parentId, name };
  store.departments.push(item);
  return { ok: true, item: structuredClone(item) };
}

/** قرارداد: DELETE /org/departments/{id} ← 409 اگر استاد دارد */
export async function deleteDepartment(me, id) {
  if (!USE_MOCKS) return real();

  const store = getOrgStore();
  const dep = store.departments.find((d) => d.id === id);
  if (!dep) return { ok: false, code: "not_found", message: "گروه پیدا نشد." };
  if (!canDept(me, dep.facultyId)) return DENIED;

  if (countByDepartment(id) > 0) {
    return { ok: false, code: "conflict", message: "این گروه استاد دارد و حذف نمی‌شود." };
  }
  store.departments = store.departments.filter((d) => d.id !== id);
  return { ok: true, name: dep.name.fa };
}