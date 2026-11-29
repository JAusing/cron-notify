"use client";

import { useActionState } from "react";
import type { SendEmailResult } from "@/lib/email";
import { sendEmailAction } from "./actions";

export default function SendEmailButton() {
  const [result, action, pending] = useActionState<SendEmailResult | null>(
    sendEmailAction,
    null,
  );

  return (
    <form action={action} className="flex flex-col items-center gap-4">
      <button
        type="submit"
        disabled={pending}
        className="h-12 rounded-full bg-foreground px-8 font-medium text-background transition-colors hover:bg-[#383838] disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-[#ccc]"
      >
        {pending ? "寄送中…" : "寄送通知信"}
      </button>

      <p aria-live="polite" className="min-h-6 text-sm">
        {result?.success === true && (
          <span className="text-green-600 dark:text-green-400">
            已寄出,請到信箱查看
          </span>
        )}
        {result?.success === false && (
          <span className="text-red-600 dark:text-red-400">
            寄送失敗:{result.error}
          </span>
        )}
      </p>
    </form>
  );
}
