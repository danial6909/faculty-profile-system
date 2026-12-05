import { redirect } from "next/navigation";
import { getMessages } from "next-intl/server";
import { getMe } from "@/lib/api/session";
import { getDraft, getProfessorContext } from "@/lib/api/draft";
import { can } from "@/lib/permissions";
import ProfileEditor from "@/components/panel/profile-editor/profile-editor";

// فقط ترجمه‌هایی که پیش‌نمایش (ProfileRenderer) لازم دارد، تا چیز زیادی به مرورگر نرود
const PREVIEW_NAMESPACES = [
  "ProfileHero",
  "ProfileGenerated",
  "Tabs",
  "EducationTab",
  "PublicationsTab",
  "ProfileSidebar",
  "ContactForm",
];

async function loadPreviewMessages() {
  const result = {};
  for (const locale of ["fa", "en"]) {
    const all = await getMessages({ locale });
    result[locale] = Object.fromEntries(PREVIEW_NAMESPACES.map((ns) => [ns, all[ns]]));
  }
  return result;
}

export default async function ProfileEditPage() {
  const me = await getMe();
  if (!me || !can(me, "profile.update.own")) redirect("/panel");

  const [initial, context, messages] = await Promise.all([getDraft(), getProfessorContext(), loadPreviewMessages()]);

  return <ProfileEditor initial={initial} context={context} messages={messages} />;
}
