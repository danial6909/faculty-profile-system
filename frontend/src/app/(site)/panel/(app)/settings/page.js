import { redirect } from "next/navigation";
import Card from "@/components/ui/card";
import { getMe } from "@/lib/api/session";
import { getLanguagePolicy } from "@/lib/api/settings";
import { can } from "@/lib/permissions";
import LanguagePolicyForm from "./language-policy-form";

export default async function SettingsPage() {
  const me = await getMe();
  if (!can(me, "settings.manage")) redirect("/panel"); // مخفی بودن منو کافی نیست؛ صفحه هم چک می‌کند

  const policy = await getLanguagePolicy();

  return (
    <Card
      title="سیاست زبان محتوا"
      description="مشخص می‌کند اساتید برای انتشار پروفایل باید کدام زبان‌ها را کامل کنند. فارسی همیشه الزامی است."
    >
      <LanguagePolicyForm policy={policy} />
    </Card>
  );
}