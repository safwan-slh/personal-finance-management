import { logger } from "@/lib/logger";

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
}

/**
 * Send transactional email via Resend when configured, or log safely in development.
 */
export async function sendEmail(input: SendEmailInput): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from =
    process.env.EMAIL_FROM?.trim() || "Personal Finance <noreply@example.com>";

  if (!apiKey) {
    if (process.env.NODE_ENV === "production") {
      logger.warn("RESEND_API_KEY is not configured; email delivery skipped", {
        operation: "sendEmail",
      });
    } else {
      logger.info("Email delivery simulated (no RESEND_API_KEY)", {
        operation: "sendEmail",
        subject: input.subject,
        previewText: input.text,
      });
    }
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [input.to],
      subject: input.subject,
      html: input.html,
      text: input.text,
    }),
  });

  if (!response.ok) {
    logger.error("Failed to send email via Resend", {
      operation: "sendEmail",
      status: response.status,
    });
    throw new Error(`Email provider responded with status ${response.status}`);
  }
}

export async function sendPasswordResetEmail(params: {
  to: string;
  name?: string | null;
  resetUrl: string;
}): Promise<void> {
  const greeting = params.name ? `สวัสดีคุณ ${params.name}` : "สวัสดี";
  await sendEmail({
    to: params.to,
    subject: "รีเซ็ตรหัสผ่าน — Personal Finance Management",
    text: `${greeting}\n\nคุณได้ร้องขอรีเซ็ตรหัสผ่าน กรุณาคลิกลิงก์ด้านล่างเพื่อตั้งรหัสผ่านใหม่:\n${params.resetUrl}\n\nหากคุณไม่ได้เป็นผู้ร้องขอ สามารถเพิกเฉยอีเมลนี้ได้`,
    html: `
      <div style="font-family: sans-serif; line-height: 1.6; color: #0f172a;">
        <h2 style="color: #166534;">รีเซ็ตรหัสผ่าน</h2>
        <p>${greeting},</p>
        <p>คุณได้ร้องขอรีเซ็ตรหัสผ่านสำหรับบัญชี Personal Finance Management กรุณากดปุ่มด้านล่างเพื่อตั้งรหัสผ่านใหม่:</p>
        <p style="margin: 24px 0;">
          <a href="${params.resetUrl}" style="background-color: #166534; color: #ffffff; padding: 12px 20px; border-radius: 8px; text-decoration: none; font-weight: 600;">
            ตั้งรหัสผ่านใหม่
          </a>
        </p>
        <p style="font-size: 13px; color: #475569;">หากคุณไม่ได้เป็นผู้ร้องขอ สามารถเพิกเฉยอีเมลนี้ได้อย่างปลอดภัย</p>
      </div>
    `,
  });
}

export async function sendAccountVerificationEmail(params: {
  to: string;
  name?: string | null;
  verificationUrl: string;
}): Promise<void> {
  const greeting = params.name ? `สวัสดีคุณ ${params.name}` : "สวัสดี";
  await sendEmail({
    to: params.to,
    subject: "ยืนยันอีเมลของคุณ — Personal Finance Management",
    text: `${greeting}\n\nกรุณายืนยันอีเมลของคุณโดยคลิกลิงก์ด้านล่าง:\n${params.verificationUrl}`,
    html: `
      <div style="font-family: sans-serif; line-height: 1.6; color: #0f172a;">
        <h2 style="color: #166534;">ยืนยันอีเมลของคุณ</h2>
        <p>${greeting},</p>
        <p>ขอบคุณที่สมัครใช้งาน Personal Finance Management กรุณายืนยันอีเมลของคุณโดยกดปุ่มด้านล่าง:</p>
        <p style="margin: 24px 0;">
          <a href="${params.verificationUrl}" style="background-color: #166534; color: #ffffff; padding: 12px 20px; border-radius: 8px; text-decoration: none; font-weight: 600;">
            ยืนยันอีเมล
          </a>
        </p>
      </div>
    `,
  });
}
