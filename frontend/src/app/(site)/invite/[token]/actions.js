"use server";

import { acceptInvitation } from "@/lib/api/invitations";

// امنیت این اکشن فقط به «توکن» وابسته است. با بک‌اند واقعی باید محدودیت نرخ درخواست (rate limit) هم داشته باشد.
export async function acceptInvite(token, values) {
  return acceptInvitation(String(token ?? ""), {
    password: String(values?.password ?? ""),
    confirm: String(values?.confirm ?? ""),
  });
}