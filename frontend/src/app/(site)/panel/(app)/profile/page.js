import { redirect } from "next/navigation";
import { loadPreviewMessages } from "@/lib/preview-messages";
import { getMe } from "@/lib/api/session";
import { getDraft, getProfessorContext, listVersions } from "@/lib/api/draft";
import { can } from "@/lib/permissions";
import ProfileEditor from "@/components/panel/profile-editor/profile-editor";
import { getApprovalPolicy, getLanguagePolicy } from "@/lib/api/settings";




export default async function ProfileEditPage() {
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
    />
  );
}