import Link from "next/link";

const num = new Intl.NumberFormat("fa-IR");

export default function StatCard({ label, value, hint, href, tone = "neutral" }) {
  const accent = tone === "warn" ? "text-amber-700" : "text-neutral-900";
  const body = (
    <>
      <p className="text-xs text-neutral-500">{label}</p>
      <p className={`mt-1 text-3xl font-black leading-snug ${accent}`}>
        {value == null ? "—" : typeof value === "number" ? num.format(value) : value}
      </p>
      {hint && <p className="mt-1 text-[11px] text-neutral-400">{hint}</p>}
    </>
  );
  const cls = "block rounded-2xl border border-neutral-200 bg-white p-5 shadow-card transition-all";
  return href ? (
    <Link href={href} className={`${cls} hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-card-hover`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}