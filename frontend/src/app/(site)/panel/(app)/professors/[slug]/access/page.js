import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getMe } from "@/lib/api/session";
import { getProfessorAccess } from "@/lib/api/access";
import { can } from "@/lib/permissions";
import AccessView from "@/components/panel/professors/access-view";

export default async function ProfessorAccessPage({ params }) {
  const me = await getMe();
  if (!me || !can(me, "professor.manage")) redirect("/panel");

  const { slug } = await params;
  const data = await getProfessorAccess(me, slug);
  if (!data) notFound(); // استادِ خارج از محدوده هم ۴۰۴ می‌شود، نه «دسترسی ندارید»

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/panel/professors" className="text-xs text-primary-700 hover:underline">
          ← بازگشت به اساتید
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold text-neutral-900">دسترسی‌های {data.fullName}</h1>
        <p className="mt-1.5 text-xs text-neutral-500">
          {data.faculty} · {data.department}
        </p>
      </div>
      <AccessView data={data} />
    </div>
  );
}