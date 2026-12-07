import { cookies } from "next/headers";
import { getMockUser } from "./mock/session";

const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";

/** کاربر واردشده (قرارداد: GET /me). اگر واردنشده باشد null. */
export async function getMe() {
  if (USE_MOCKS) {
    const store = await cookies();
    return getMockUser(store.get("mock-user")?.value);
  }
  throw new Error("API واقعی هنوز وصل نشده است.");
}