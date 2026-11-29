import { isAuthorized } from "@/lib/auth";
import { sendNotificationEmail } from "@/lib/email";

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return Response.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const result = await sendNotificationEmail();
  return Response.json(result, { status: result.success ? 200 : 502 });
}
