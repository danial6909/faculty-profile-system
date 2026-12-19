export default function CompletionRing({ percent, size = 112 }) {
  const r = (size - 14) / 2;
  const c = 2 * Math.PI * r;
  const fa = new Intl.NumberFormat("fa-IR").format(percent);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`تکمیل پروفایل: ${fa} درصد`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#eceae4" strokeWidth="11" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="#0D9488"
        strokeWidth="11"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - percent / 100)}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" className="fill-neutral-900 text-2xl font-black">
        {fa}٪
      </text>
    </svg>
  );
}