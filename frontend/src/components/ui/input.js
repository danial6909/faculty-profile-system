// ورودی متنی پایه. تمام props استاندارد input را می‌پذیرد (value, onChange, dir, ...).
export default function Input({ className = "", ...props }) {
  return (
    <input
      className={`w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 transition-colors hover:border-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:bg-neutral-50 disabled:text-neutral-400 aria-invalid:border-red-500 aria-invalid:focus-visible:ring-red-500 ${className}`}
      {...props}
    />
  );
}