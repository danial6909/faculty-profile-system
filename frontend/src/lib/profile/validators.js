export function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

// ORCID iD: چهار گروه چهاررقمی؛ رقم آخر می‌تواند X باشد
export const isOrcid = (value) => /^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/.test(value);