import faMessages from "../../../../messages/fa.json";
import enMessages from "../../../../messages/en.json";

// هر گروهِ Mock به دانشکده‌ای تعلق دارد (هم‌راستا با mock-professors.js)
const GROUP_FACULTY = {
  digitalSystems: "computerEngineering",
  aiRobotics: "computerEngineering",
  biotechnology: "medicineBiotech",
  dataScience: "basicSciences",
  fluidDynamics: "electricalEngineering",
  financialEconomics: "managementEconomics",
};

export function getOrgStore() {
  if (!globalThis.__mockOrg) {
    globalThis.__mockOrg = {
      seq: 0,
      faculties: Object.keys(faMessages.Faculty).map((id) => ({
        id,
        name: { fa: faMessages.Faculty[id], en: enMessages.Faculty[id] },
      })),
      departments: Object.entries(GROUP_FACULTY).map(([id, facultyId]) => ({
        id,
        facultyId,
        name: { fa: faMessages.Group[id], en: enMessages.Group[id] },
      })),
    };
  }
  return globalThis.__mockOrg;
}