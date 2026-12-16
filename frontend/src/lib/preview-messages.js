import { getMessages } from "next-intl/server";

// فقط ترجمه‌هایی که ProfileRenderer لازم دارد، تا چیز زیادی به مرورگر نرود
const PREVIEW_NAMESPACES = [
  "ProfileHero",
  "ProfileGenerated",
  "Tabs",
  "BioTab",
  "EducationTab",
  "PublicationsTab",
  "ProfileSidebar",
  "ContactForm",
];

export async function loadPreviewMessages() {
  const result = {};
  for (const locale of ["fa", "en"]) {
    const all = await getMessages({ locale });
    result[locale] = Object.fromEntries(PREVIEW_NAMESPACES.map((ns) => [ns, all[ns]]));
  }
  return result;
}