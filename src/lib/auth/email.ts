import "server-only";

import { Resend } from "resend";

import { getServerEnv } from "@/lib/env/server";
import { logger } from "@/lib/observability/logger";

type TransactionalEmail = {
  to: string;
  subject: string;
  heading: string;
  message: string;
  actionLabel: string;
  actionUrl: string;
};

let resend: Resend | undefined;

function getResendClient() {
  resend ??= new Resend(getServerEnv().RESEND_API_KEY);
  return resend;
}

function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[character] ?? character,
  );
}

export async function sendTransactionalEmail({
  to,
  subject,
  heading,
  message,
  actionLabel,
  actionUrl,
}: TransactionalEmail) {
  const { EMAIL_FROM } = getServerEnv();

  const { error } = await getResendClient().emails.send({
    from: EMAIL_FROM,
    to,
    subject,
    text: `${heading}\n\n${message}\n\n${actionLabel}: ${actionUrl}`,
    html: `
      <div style="background:#f4f5f7;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#101114">
        <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #dedfe3;border-radius:16px;padding:32px">
          <p style="margin:0 0 12px;font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#2563eb">
            Resume Builder
          </p>
          <h1 style="margin:0;font-size:28px;line-height:1.2">${escapeHtml(heading)}</h1>
          <p style="margin:18px 0 24px;line-height:1.7;color:#666a73">${escapeHtml(message)}</p>
          <a href="${escapeHtml(actionUrl)}" style="display:inline-block;border-radius:12px;background:#111827;padding:13px 18px;color:#ffffff;text-decoration:none;font-weight:700">
            ${escapeHtml(actionLabel)}
          </a>
          <p style="margin:24px 0 0;font-size:12px;line-height:1.6;color:#666a73">
            If you did not request this email, you can safely ignore it.
          </p>
        </div>
      </div>
    `,
  });

  if (error) {
    logger.error("Transactional email failed", {
      emailType: subject,
      providerCode: error.name,
    });
    throw new Error("Email delivery failed");
  }
}
