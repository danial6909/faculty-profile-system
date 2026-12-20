import { lookupInvitation } from "@/lib/api/invitations";
import AcceptForm from "@/components/invite/accept-form";

// توکن در آدرس است: به سایت دیگری از طریق Referer نشت نکند و ایندکس نشود
export const metadata = {
  title: "فعال‌سازی حساب",
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

export default async function InvitePage({ params }) {
  const { token } = await params;
  const invite = await lookupInvitation(token);

  return (
    <main className="grid min-h-screen place-items-center bg-neutral-100 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-7 shadow-card">
        {invite ? (
          <AcceptForm token={token} invite={invite} />
        ) : (
          <div className="py-6 text-center">
            <p className="text-base font-bold text-neutral-900">این لینک معتبر نیست یا منقضی شده است.</p>
            <p className="mt-2 text-xs leading-6 text-neutral-500">
              برای دریافت دعوت‌نامه‌ی جدید با مدیر دانشکده‌ی خود تماس بگیرید.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}