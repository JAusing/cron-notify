import { timingSafeEqual } from "node:crypto";
import { connectDB } from "@/lib/mongodb";
import { Ping } from "@/models/Ping";

// 驗證 Authorization: Bearer <CRON_SECRET>
function isAuthorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false; // 沒設定 secret 一律拒絕

  const expected = Buffer.from(`Bearer ${secret}`);
  const actual = Buffer.from(request.headers.get("authorization") ?? "");

  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return Response.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const ping = await Ping.create({ calledAt: new Date() });

    return Response.json({
      success: true,
      id: ping._id.toString(),
      calledAt: ping.calledAt.toISOString(),
    });
  } catch (error) {
    console.error("[api/ping] 寫入資料庫失敗:", error);
    return Response.json(
      { success: false, error: "寫入資料庫失敗" },
      { status: 500 },
    );
  }
}
