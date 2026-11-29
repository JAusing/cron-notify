"use server";

import { sendNotificationEmail, type SendEmailResult } from "@/lib/email";

// 供首頁按鈕使用。在伺服器端直接寄信,CRON_SECRET 不會暴露到瀏覽器。
export async function sendEmailAction(): Promise<SendEmailResult> {
  return sendNotificationEmail();
}
