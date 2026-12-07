"use client";

import { useState } from "react";
import Card from "@/components/ui/card";
import Field from "@/components/ui/field";
import Input from "@/components/ui/input";
import LocalizedField from "@/components/panel/localized-field";

export default function PlaygroundPage() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState({ fa: "دکتر علیرضا رضایی", en: "" });
  const [bio, setBio] = useState({ fa: "", en: "" });

  const emailError = email && !email.includes("@") ? "ایمیل معتبر نیست." : undefined;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5 p-6">
      <Card title="Field + Input" description="برچسب به ورودی وصل است؛ روی برچسب کلیک کن.">
        <Field label="ایمیل" hint="ایمیل عمومی نمایش داده نمی‌شود." error={emailError}>
          {(p) => <Input {...p} type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} />}
        </Field>
      </Card>

      <Card title="LocalizedField (تک‌خطی)" description="فقط فارسی را پر کن و هشدار انگلیسی را ببین.">
        <LocalizedField label="نام" value={name} onChange={setName} />
      </Card>

      <Card title="LocalizedField (چندخطی، انگلیسی الزامی)">
        <LocalizedField
          label="درباره من"
          multiline
          requiredLocales={["fa", "en"]}
          value={bio}
          onChange={setBio}
          error={{ en: bio.fa && !bio.en ? "نسخه‌ی انگلیسی الزامی است." : undefined }}
        />
      </Card>

      <pre dir="ltr" className="overflow-x-auto rounded-xl bg-neutral-900 p-4 text-xs text-neutral-100">
        {JSON.stringify({ email, name, bio }, null, 2)}
      </pre>
    </div>
  );
}