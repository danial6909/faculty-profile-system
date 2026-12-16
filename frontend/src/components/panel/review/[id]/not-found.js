import Link from "next/link";
import { Inbox } from "lucide-react";
import Card from "@/components/ui/card";

export default function ReviewNotFound() {
  return (
    <Card>
      <div className="flex flex-col items-center gap-3 py-10 text-center">
        <Inbox className="size-8 text-neutral-400" aria-hidden="true" />
        <p className="text-sm font-bold text-neutral-800">این درخواست دیگر وجود ندارد.</p>
        <p className="max-w-sm text-xs leading-6 text-neutral-500">
          ممکن است استاد آن را حذف کرده یا قبلاً بررسی شده باشد.
        </p>
        <Link href="/panel/review" className="text-xs font-semibold text-primary-700 hover:underline">
          بازگشت به فهرست بازبینی
        </Link>
      </div>
    </Card>
  );
}