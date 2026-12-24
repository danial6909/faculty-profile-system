import { beforeEach, describe, expect, it } from "vitest";
import { resetMocks } from "@/test/helpers";
import { getMockUser } from "./mock/session";
import { listActivity, logSystemEvent } from "./audit";

beforeEach(resetMocks);

describe("فعالیت‌های اخیر", () => {
  it("رویداد سیستمی فقط برای کسی که permission لازم را دارد دیده می‌شود", async () => {
    logSystemEvent({ actor: "مدیر", text: "نقشی را تغییر داد", requires: "role.manage" });

    expect(await listActivity(getMockUser("admin"))).toHaveLength(1);
    expect(await listActivity(getMockUser("dean"))).toHaveLength(0);
    expect(await listActivity(getMockUser("professor"))).toHaveLength(0);
  });
});