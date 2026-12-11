const HEX = /^#[0-9a-f]{6}$/i;

function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  const channel = (v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

// رنگ خوانا روی یک پس‌زمینه: روی رنگ روشن متن تیره، روی رنگ تیره متن سفید
export const onColor = (hex) => (luminance(hex) > 0.4 ? "#0B1220" : "#FFFFFF");

/**
 * متغیرهای CSS تم صفحه‌ی پروفایل. رنگ فقط با فرمت #RRGGBB پذیرفته می‌شود
 * (مقدار از بک‌اند می‌آید و مستقیم در style قرار می‌گیرد؛ پس باید اعتبارسنجی شود).
 */
export function profileThemeVars(theme) {
  const primary = HEX.test(theme?.primaryColor ?? "") ? theme.primaryColor : "#0F2B48";
  const accent = HEX.test(theme?.secondaryColor ?? "") ? theme.secondaryColor : "#0D9488";
  return {
    "--brand-primary": primary,
    "--brand-primary-foreground": onColor(primary),
    "--b": primary,
    "--a": accent,
    "--fg": onColor(primary),
    "--oa": onColor(accent),
  };
}