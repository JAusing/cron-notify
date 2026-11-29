import { timingSafeEqual } from "node:crypto";

// 驗證 Authorization: Bearer <CRON_SECRET>
export function isAuthorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false; // 沒設定 secret 一律拒絕

  const expected = Buffer.from(`Bearer ${secret}`);
  const actual = Buffer.from(request.headers.get("authorization") ?? "");

  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
