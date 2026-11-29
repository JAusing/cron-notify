import { isAuthorized } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Ping } from "@/models/Ping";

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
