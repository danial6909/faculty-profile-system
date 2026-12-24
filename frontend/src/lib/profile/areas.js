// نگاشت «بخش قابل کنترل» به کلیدهای سند پروفایل. افزودن بخش جدید = یک ردیف اینجا + یک ردیف در registry
export const AREAS = {
  identity: {
    code: "profile.identity.edit",
    label: "اطلاعات پایه و ظاهر",
    keys: ["identity", "acceptingStudents", "theme"],
  },
  contact: { code: "profile.contact.edit", label: "اطلاعات تماس", keys: ["contact"] },
  content: { code: "profile.content.edit", label: "منوها و بلوک‌ها", keys: ["menus", "sidebar"] },
};

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** شناسه‌ی بخش‌هایی که بین دو سند فرق دارند */
export function changedAreas(before, after) {
  return Object.entries(AREAS)
    .filter(([, area]) => area.keys.some((key) => !same(before?.[key], after?.[key])))
    .map(([id]) => id);
}

/** عنوان بخش‌هایی که تغییر کرده‌اند ولی اجازه‌اش نیست. hasPermission(code) => boolean */
export function blockedAreas(before, after, hasPermission) {
  return changedAreas(before, after)
    .filter((id) => !hasPermission(AREAS[id].code))
    .map((id) => AREAS[id].label);
}