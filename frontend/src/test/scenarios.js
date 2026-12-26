import { getDraft, saveDraft } from "@/lib/api/draft";
import { getRoleStore } from "@/lib/api/mock/roles";

/** پیش‌نویس را می‌خواند، کپی را با mutate تغییر می‌دهد و ذخیره می‌کند */
export async function editDraft(mutate) {
  const { document, revision } = await getDraft();
  const next = structuredClone(document);
  mutate(next);
  await saveDraft(next, revision);
  return next;
}

/** دو مورد ترجمه‌ی انگلیسی‌ای که در سند Mock عمداً خالی‌اند را پر می‌کند */
export function fillEnglish(doc) {
  doc.menus.find((m) => m.key === "teaching").title.en = "Courses";
  const education = doc.menus.flatMap((m) => m.blocks).find((b) => b.type === "education_list");
  for (const item of education.data.items) {
    if (!item.institution.en) item.institution.en = "Isfahan University of Technology";
  }
}

/** مدیر دانشکده را به دانشکده‌ای می‌برد که استاد Mock در آن نیست (برای تست محدوده) */
export function moveDeanToOtherFaculty() {
  const assignment = getRoleStore().assignments.find((a) => a.userId === "u-dean" && a.roleId === "r-dean");
  assignment.scope = { type: "FACULTY", id: "electricalEngineering" };
}