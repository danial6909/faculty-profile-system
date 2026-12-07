import { useLocale } from "next-intl";
import { User, GraduationCap, BookMarked, Library, FileText } from "lucide-react";
import ProfileHero from "./profile-hero";
import ProfileSidebar from "./profile-sidebar";
import ProfileTabs from "./profile-tabs";
import BlockInserter from "./editing/block-inserter";
import { BlockList } from "./blocks/block-renderer";
import { formatNumber } from "@/lib/format";

const ICON_CLASS = "size-3.5";
const MENU_ICONS = {
  about: <User className={ICON_CLASS} />,
  education: <GraduationCap className={ICON_CLASS} />,
  teaching: <BookMarked className={ICON_CLASS} />,
  publications: <Library className={ICON_CLASS} />,
};

export default function ProfileRenderer({ profile }) {
  const locale = useLocale();

  // هر منو یک تب؛ ترتیب با order
  const tabs = [...profile.menus]
    .sort((a, b) => a.order - b.order)
    .map((menu) => ({
      id: menu.key,
      label: menu.title,
      icon: MENU_ICONS[menu.key] ?? <FileText className={ICON_CLASS} />,
      count:
        menu.key === "publications" && profile.stats.articlesCount != null
          ? formatNumber(profile.stats.articlesCount, locale)
          : undefined,
      content: (
        <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-card">
          <BlockList blocks={menu.blocks} />
          {/* فقط در پنل دیده می‌شود */}
          <BlockInserter scope={{ menu: menu.key }} />
        </section>
      ),
    }));

  return (
    <div style={{ "--brand-primary": profile.theme.primaryColor }}>
      <ProfileHero profile={profile} />
      <div className="container-page grid grid-cols-1 gap-6 py-8 lg:grid-cols-[1fr_340px]">
        <div>
          <ProfileTabs tabs={tabs} />
        </div>
        <ProfileSidebar profile={profile} />
      </div>
    </div>
  );
}