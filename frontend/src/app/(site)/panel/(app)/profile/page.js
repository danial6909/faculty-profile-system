import { redirect } from "next/navigation";
import { loadPreviewMessages } from "@/lib/preview-messages";
import { getMe } from "@/lib/api/session";
import { getDraft, getProfessorContext, listVersions } from "@/lib/api/draft";
import { can } from "@/lib/permissions";
import ProfileEditor from "@/components/panel/profile-editor/profile-editor";
import { getApprovalPolicy, getLanguagePolicy } from "@/lib/api/settings";


const SAFE = /^[\w-]{1,80}$/; // آنچه از آدرس می‌آید قبل از استفاده اعتبارسنجی می‌شود
const first = (v) => (Array.isArray(v) ? v[0] : v);

function parseFocus(sp) {
  const area = first(sp.go);
  if (!area || !SAFE.test(area)) return null;
  const pick = (key) => {
    const v = first(sp[key]);
    return v && SAFE.test(v) ? v : undefined;
  };
  const lang = first(sp.lang);
  return {
    area,
    menuKey: pick("menu"),
    blockId: pick("block"),
    locale: lang === "en" || lang === "fa" ? lang : undefined,
  };
}

export default async function ProfileEditPage({ searchParams }) {
  const sp = await searchParams;
  const me = await getMe();
  if (!me || !can(me, "profile.update.own")) redirect("/panel");

  const [initial, context, messages, policy, versions, approval] = await Promise.all([
    getDraft(),
    getProfessorContext(),
    loadPreviewMessages(),
    getLanguagePolicy(),
    listVersions(),
    getApprovalPolicy(),
  ]);

  return (
    <ProfileEditor
      initial={initial}
      context={context}
      messages={messages}
      policy={policy}
      approval={approval}
      initialVersions={versions}
      initialFocus={parseFocus(sp)}
    />
  );
}