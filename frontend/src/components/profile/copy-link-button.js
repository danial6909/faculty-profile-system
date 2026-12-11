"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link2, Check, Share2 } from "lucide-react";
import Button from "../ui/button";

export default function CopyLinkButton({ tone = "light" }) {
  const t = useTranslations("ProfileHero");
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // no-op — clipboard API might be unavailable (e.g. insecure context)
    }
  };

  if (tone === "dark") {
    return (
      <button
        type="button"
        onClick={handleCopy}
        className="profile-glass inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-[15px] font-medium text-[color:var(--fg)] transition-transform hover:-translate-y-0.5"
      >
        {copied ? <Check className="size-3.5" /> : <Share2 className="size-3.5" />}
        {copied ? t("copyLinkDone") : t("copyLink")}
      </button>
    );
  }

  return (
    <Button type="button" variant="outlined" size="sm" onClick={handleCopy}>
      {copied ? <Check className="size-3.5" /> : <Link2 className="size-3.5" />}
      {copied ? t("copyLinkDone") : t("copyLink")}
    </Button>
  );
}