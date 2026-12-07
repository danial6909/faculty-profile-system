export default function Card({ title, description, actions, className = "", children }) {
  return (
    <section className={`rounded-2xl border border-neutral-200 bg-white p-5 shadow-card ${className}`}>
      {(title || actions) && (
        <header className="mb-4 flex items-start justify-between gap-3">
          <div>
            {title && <h2 className="text-sm font-bold text-neutral-900">{title}</h2>}
            {description && <p className="mt-1 text-xs text-neutral-500">{description}</p>}
          </div>
          {actions}
        </header>
      )}
      {children}
    </section>
  );
}