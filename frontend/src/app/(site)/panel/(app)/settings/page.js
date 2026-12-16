import { redirect } from "next/navigation";
import Card from "@/components/ui/card";
import { getMe } from "@/lib/api/session";
import { getApprovalPolicy, getLanguagePolicy } from "@/lib/api/settings";
import { can } from "@/lib/permissions";
import LanguagePolicyForm from "./language-policy-form";
import ApprovalPolicyForm from "./approval-policy-form";

export default async function SettingsPage() {
  const me = await getMe();
  if (!can(me, "settings.manage")) redirect("/panel"); // مخفی بودن منو کافی نیست؛ صفحه هم چک می‌کند

  const [policy, approval] = await Promise.all([getLanguagePolicy(), getApprovalPolicy()]);

  return (
    <div className="flex flex-col gap-5">
      <Card
        title="سیاست زبان محتوا"
        description="مشخص می‌کند اساتید برای انتشار پروفایل باید کدام زبان‌ها را کامل کنند. فارسی همیشه الزامی است."
      >
        <LanguagePolicyForm policy={policy} />
      </Card>
      <Card title="انتشار پس از تأیید" description="عیین می‌کند تغییرات پروفایل و مقالات اساتید مستقیم منتشر شود یا ابتدا بازبینی شود.">
        <ApprovalPolicyForm approval={approval} />
      </Card>
    </div>
  );
}