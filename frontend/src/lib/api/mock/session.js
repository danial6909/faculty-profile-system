const FACULTY = {
  type: "FACULTY",
  id: "computerEngineering",
  name: "دانشکده مهندسی کامپیوتر",
};
const GLOBAL = { type: "GLOBAL" };

const USERS = {
  professor: {
    id: "u-prof",
    displayName: "دکتر علیرضا رضایی",
    email: "a-rezaei@example.ac.ir",
    locale: "fa",
    csrfToken: "mock-csrf",
    professorId: "a-rezaei",
    roles: [{ id: "r-prof", name: "استاد", scope: { type: "SELF" } }],
    permissions: [
      { code: "profile.update.own", scope: { type: "SELF" } },
      { code: "publications.manage.own", scope: { type: "SELF" } },
    ],
  },
  dean: {
    id: "u-dean",
    displayName: "دکتر مریم سلیمانی",
    email: "dean@example.ac.ir",
    locale: "fa",
    csrfToken: "mock-csrf",
    professorId: null,
    roles: [{ id: "r-dean", name: "مدیر دانشکده", scope: FACULTY }],
    permissions: [
      { code: "profile.approve", scope: FACULTY },
      { code: "professor.view", scope: FACULTY },
      { code: "structure.department.manage", scope: FACULTY },
            { code: "professor.manage", scope: FACULTY },
    ],
  },
  admin: {
    id: "u-admin",
    displayName: "مدیر سامانه",
    email: "admin@example.ac.ir",
    locale: "fa",
    csrfToken: "mock-csrf",
    professorId: null,
    roles: [{ id: "r-admin", name: "مدیر کل سامانه", scope: GLOBAL }],
    permissions: [
      "profile.approve",
      "professor.view",
      "professor.manage",
      "structure.faculty.manage",
      "structure.department.manage",
      "role.manage",
      "settings.manage",
    ].map((code) => ({ code, scope: GLOBAL })),
  },
};

export function getMockUser(key) {
  return USERS[key] ?? USERS.professor; // پیش‌فرض: استاد
}
export function listMockUsers() {
  return Object.values(USERS);
}
