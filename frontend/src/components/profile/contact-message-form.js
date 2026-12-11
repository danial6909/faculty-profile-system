"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Send } from "lucide-react";

export default function ContactMessageForm({ professorName }) {
  const t = useTranslations("ContactForm");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: اتصال به API واقعی (POST /public/professors/{slug}/messages) با honeypot و rate limit سمت سرور
    setSent(true);
  };

  if (sent) {
    return (
      <p className="profile-soft rounded-2xl p-4 text-center text-sm leading-7 text-neutral-700">
        {t("sent", { name: professorName })}
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <input required type="text" aria-label={t("namePlaceholder")} placeholder={t("namePlaceholder")} className="profile-input" />
        <input required type="email" aria-label={t("emailPlaceholder")} placeholder={t("emailPlaceholder")} className="profile-input" />
      </div>
      <input required type="text" aria-label={t("subjectPlaceholder")} placeholder={t("subjectPlaceholder")} className="profile-input" />
      <textarea required rows={4} aria-label={t("messagePlaceholder")} placeholder={t("messagePlaceholder")} className="profile-input resize-none" />
      <button
        type="submit"
        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-brand px-5 py-3.5 text-[15px] font-extrabold text-[color:var(--brand-primary-foreground)] shadow-[0_16px_28px_-16px_var(--b)] transition-transform hover:-translate-y-0.5"
      >
        <Send className="size-4" aria-hidden="true" />
        {t("submit")}
      </button>
    </form>
  );
}