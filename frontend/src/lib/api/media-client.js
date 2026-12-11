// بارگذاری تصویر (سمت مرورگر). در حالت Mock تصویر بُرش و کوچک می‌شود و به‌صورت data URL برمی‌گردد.
// با بک‌اند واقعی: POST /panel/media (multipart, purpose=avatar) ← { id, url }

const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;

async function toSquareDataUrl(file, size) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const side = Math.min(bitmap.width, bitmap.height); // بُرش مرکزی مربع
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  canvas
    .getContext("2d")
    .drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, size, size);
  bitmap.close();
  return canvas.toDataURL("image/webp", 0.85);
}

/** @returns {Promise<{ mediaId: string, url: string }>} */
export async function uploadAvatar(file) {
  // نوع واقعی فایل را بک‌اند از محتوا تشخیص می‌دهد؛ این فقط بررسی سریع برای کاربر است
  if (!ALLOWED.includes(file.type)) throw new Error("فقط فایل JPG، PNG یا WebP مجاز است.");
  if (file.size > MAX_BYTES) throw new Error("حجم تصویر نباید بیشتر از ۵ مگابایت باشد.");

  if (USE_MOCKS) {
    try {
      return { mediaId: `mock_${Date.now()}`, url: await toSquareDataUrl(file, 512) };
    } catch {
      throw new Error("فایل تصویر معتبر نیست.");
    }
  }
  throw new Error("API واقعی هنوز وصل نشده است.");
}