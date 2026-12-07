import { getTranslations } from "next-intl/server";
import { listProfessorsMock, listFacultiesMock } from "./mock/professors";

// تا وقتی بک‌اند آماده نیست Mock فعال است. بعداً با NEXT_PUBLIC_USE_MOCKS=false خاموش می‌شود.
const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";

async function getTranslators(locale) {
  const [tFaculty, tGroup, tRank, tRoom, tBadge] = await Promise.all([
    getTranslations({ locale, namespace: "Faculty" }),
    getTranslations({ locale, namespace: "Group" }),
    getTranslations({ locale, namespace: "Rank" }),
    getTranslations({ locale, namespace: "RoomType" }),
    getTranslations({ locale, namespace: "Badge" }),
  ]);
  return { tFaculty, tGroup, tRank, tRoom, tBadge };
}

/** @returns {Promise<import("./types").Paginated<import("./types").ProfessorCard>>} */
export async function getProfessors(params = {}) {
  if (USE_MOCKS) {
    const t = await getTranslators(params.locale ?? "fa");
    return listProfessorsMock(params, t);
  }
  throw new Error("API واقعی هنوز وصل نشده است.");
}

export async function getFaculties(locale = "fa") {
  if (USE_MOCKS) {
    const t = await getTranslators(locale);
    return listFacultiesMock(t);
  }
  throw new Error("API واقعی هنوز وصل نشده است.");
}