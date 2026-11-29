import { Resend } from "resend";

const TO_EMAIL = "jess.babu@gmail.com";
// 未驗證自己的網域前,Resend 只允許用此寄件人寄給註冊帳號的信箱
const FROM_EMAIL = "cron-notify <onboarding@resend.dev>";

const SUBJECT = "🎉 恭喜!你已經快學完所有積木了";

export type SendEmailResult =
  | { success: true; id: string }
  | { success: false; error: string };

// 一般 email 客戶端(Gmail、Outlook 等)對 CSS 支援有限:
// 這裡使用 table 排版 + inline style,寬度上限 600px,手機也能正常顯示。
function buildHtml(sentAt: string) {
  const blocks = [
    "建立 Next.js 專案(App Router)",
    "建立 API,並用 Mongoose 寫入 MongoDB",
    "用 CRON_SECRET 保護 API",
    "串接 cron-job.org 排程呼叫",
    "串接 Resend 寄出 Email",
    "前端按鈕觸發寄信(Server Action)",
  ];

  const items = blocks
    .map(
      (b) => `
              <tr>
                <td style="padding:6px 0;font-size:15px;line-height:22px;color:#374151;">
                  <span style="color:#16a34a;font-weight:bold;">✓</span>&nbsp; ${b}
                </td>
              </tr>`,
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="zh-Hant">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${SUBJECT}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f3f4f6;">
    <!-- 預覽文字(收件匣列表中顯示) -->
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">
      你一路完成了這麼多積木,離畢業只差最後一步!
    </div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f3f4f6;">
      <tr>
        <td align="center" style="padding:24px 12px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background-color:#ffffff;border-radius:12px;overflow:hidden;">
            <tr>
              <td align="center" style="background-color:#4f46e5;padding:36px 24px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','Microsoft JhengHei',sans-serif;">
                <div style="font-size:44px;line-height:52px;">🎉</div>
                <h1 style="margin:12px 0 0;font-size:26px;line-height:34px;color:#ffffff;font-weight:700;">
                  恭喜你!
                </h1>
                <p style="margin:8px 0 0;font-size:16px;line-height:24px;color:#e0e7ff;">
                  課程的積木,你已經快學完了
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:32px 28px 8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','Microsoft JhengHei',sans-serif;">
                <p style="margin:0 0 16px;font-size:16px;line-height:26px;color:#111827;">
                  嗨 Jess,
                </p>
                <p style="margin:0 0 20px;font-size:16px;line-height:26px;color:#374151;">
                  從建立專案、串資料庫、設定排程,到寄出這封信,你已經親手組合了一塊又一塊積木。能收到這封信,代表它們已經真的串在一起運作了。
                </p>
                <p style="margin:0 0 8px;font-size:15px;font-weight:600;color:#111827;">
                  你已經完成的積木:
                </p>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${items}
                </table>
                <p style="margin:24px 0 0;font-size:16px;line-height:26px;color:#374151;">
                  只剩最後一小段路了,繼續加油,期待看到你完成全部積木的那一天!
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 28px 32px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','Microsoft JhengHei',sans-serif;">
                <hr style="border:none;border-top:1px solid #e5e7eb;margin:0 0 16px;" />
                <p style="margin:0;font-size:12px;line-height:18px;color:#9ca3af;">
                  這封信由 cron-notify 自動寄出<br />
                  寄出時間:${sentAt}(台北時間)
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

// 純文字版本:不支援 HTML 的客戶端會顯示它,也有助於降低被判定為垃圾信的機率
function buildText(sentAt: string) {
  return [
    "恭喜你!課程的積木,你已經快學完了 🎉",
    "",
    "嗨 Jess,",
    "",
    "從建立專案、串資料庫、設定排程,到寄出這封信,你已經親手組合了一塊又一塊積木。",
    "能收到這封信,代表它們已經真的串在一起運作了。",
    "",
    "你已經完成的積木:",
    "✓ 建立 Next.js 專案(App Router)",
    "✓ 建立 API,並用 Mongoose 寫入 MongoDB",
    "✓ 用 CRON_SECRET 保護 API",
    "✓ 串接 cron-job.org 排程呼叫",
    "✓ 串接 Resend 寄出 Email",
    "✓ 前端按鈕觸發寄信(Server Action)",
    "",
    "只剩最後一小段路了,繼續加油,期待看到你完成全部積木的那一天!",
    "",
    "--",
    "這封信由 cron-notify 自動寄出",
    `寄出時間:${sentAt}(台北時間)`,
  ].join("\n");
}

export async function sendNotificationEmail(): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[email] 未設定 RESEND_API_KEY");
    return { success: false, error: "伺服器未設定 RESEND_API_KEY" };
  }

  const resend = new Resend(apiKey);
  const sentAt = new Date().toLocaleString("zh-TW", {
    timeZone: "Asia/Taipei",
    hour12: false,
  });

  const { data, error } = await resend.emails.send({
    from: FROM_EMAIL,
    to: TO_EMAIL,
    subject: SUBJECT,
    html: buildHtml(sentAt),
    text: buildText(sentAt),
  });

  if (error) {
    console.error("[email] 寄信失敗:", error);
    return { success: false, error: error.message };
  }

  return { success: true, id: data.id };
}
