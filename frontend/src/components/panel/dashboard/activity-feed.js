const dateFmt = new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Tehran" });

export default function ActivityFeed({ items }) {
  if (items.length === 0) {
    return <p className="py-6 text-center text-xs text-neutral-400">هنوز فعالیتی ثبت نشده است.</p>;
  }
  return (
    <ol className="flex flex-col">
      {items.map((e) => (
        <li key={e.id} className="flex items-start gap-3 border-b border-dashed border-neutral-200 py-3 last:border-0">
          <i aria-hidden="true" className="mt-2 size-2 shrink-0 rounded-full bg-secondary-500" />
          <div className="min-w-0">
            <p className="text-[13px] leading-6 text-neutral-800">
              <b className="font-bold">{e.actor}</b> {e.text}
            </p>
            <p className="text-[11px] text-neutral-400">{dateFmt.format(new Date(e.at))}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}