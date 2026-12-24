import { redirect } from "next/navigation";
import PanelShell from "@/components/panel/panel-shell";
import { NAV_ITEMS } from "@/components/panel/nav-config";
import { getMe } from "@/lib/api/session";
import { listNotifications } from "@/lib/api/notifications";
import { can } from "@/lib/permissions";

export default async function PanelAppLayout({ children }) {
  const me = await getMe();
  if (!me) redirect("/login");

  // فقط منوهایی که کاربر permission‌شان را دارد (به مرورگر فقط رشته‌ها می‌رود)
   const visible = (item) =>
    (!item.requires || can(me, item.requires)) && (!item.requiresAny || item.requiresAny.some((code) => can(me, code)));
  const items = NAV_ITEMS.filter(visible);
  const notifications = await listNotifications(me);
  const showMockSwitcher = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";

  return (
    <PanelShell me={me} items={items} notifications={notifications} showMockSwitcher={showMockSwitcher}>
      {children}
    </PanelShell>
  );
}