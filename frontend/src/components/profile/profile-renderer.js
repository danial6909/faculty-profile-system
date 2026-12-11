import { useLocale } from "next-intl";
import { User, GraduationCap, BookMarked, Library, FileText } from "lucide-react";
import ProfileHero from "./profile-hero";
import ProfileStats from "./profile-stats";
import ProfileSidebar from "./profile-sidebar";
import ProfileTabs from "./profile-tabs";
import { SectionedBlocks } from "./blocks/block-renderer";
import { formatNumber } from "@/lib/format";
import { profileThemeVars } from "@/lib/color";

const ICON_CLASS = "size-3.5";
const MENU_ICONS = {
  about: <User className={ICON_CLASS} />,
  education: <GraduationCap className={ICON_CLASS} />,
  teaching: <BookMarked className={ICON_CLASS} />,
  publications: <Library className={ICON_CLASS} />,
};

export default function ProfileRenderer({ profile }) {
  const locale = useLocale();

  // هر منو یک تب؛ ترتیب با order. علایق پژوهشی در کارت اول اولین منو نشان داده می‌شوند.
  const tabs = [...profile.menus]
    .sort((a, b) => a.order - b.order)
    .map((menu, index) => ({
      id: menu.key,
      label: menu.title,
      icon: MENU_ICONS[menu.key] ?? <FileText className={ICON_CLASS} />,
      count:
        menu.key === "publications" && profile.stats.articlesCount != null
          ? formatNumber(profile.stats.articlesCount, locale)
          : undefined,
      content: (
        <SectionedBlocks
          blocks={menu.blocks}
          scope={{ menu: menu.key }}
          interests={index === 0 ? profile.identity.interests : null}
        />
      ),
    }));

  return (
    <div className="profile-theme" style={profileThemeVars(profile.theme)}>
      <ProfileHero profile={profile} />
      <ProfileStats profile={profile} />
      <div className="container-page pb-16 pt-8">
        <ProfileTabs tabs={tabs} aside={<ProfileSidebar profile={profile} />} />
      </div>
    </div>
  );
}