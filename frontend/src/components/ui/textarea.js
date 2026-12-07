export default function Textarea({ className = "", rows = 4, ...props }) {
  return (
    <textarea
      rows={rows}
      className={`w-full resize-y rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm leading-7 text-neutral-900 placeholder:text-neutral-400 transition-colors hover:border-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:bg-neutral-50 disabled:text-neutral-400 aria-invalid:border-red-500 aria-invalid:focus-visible:ring-red-500 ${className}`}
      {...props}
    />
  );
}