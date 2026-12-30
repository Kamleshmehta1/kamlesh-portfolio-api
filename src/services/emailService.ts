import { env } from '../config/env.js';
import type { ContactPayload } from '../types/domain.js';

export interface EmailResult {
  sent: boolean;
  provider: 'resend' | 'brevo' | 'none';
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function buildHtml({ name, email, message }: ContactPayload): string {
  return `
    <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e4e4e7;border-radius:12px;">
      <h2 style="margin:0 0 16px;color:#09090b;">New Portfolio Message</h2>
      <p style="margin:0 0 8px;font-size:14px;"><strong>From:</strong> ${escapeHtml(name)} (${escapeHtml(email)})</p>
      <div style="margin-top:16px;padding:14px;background:#f4f4f5;border-radius:8px;white-space:pre-wrap;font-size:14px;color:#18181b;">${escapeHtml(message)}</div>
    </div>
  `;
}

async function sendViaResend(payload: ContactPayload): Promise<'resend'> {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.resendApiKey}`,
    },
    body: JSON.stringify({
      from: env.emailFrom,
      to: [env.notifyEmail],
      reply_to: payload.email,
      subject: `Portfolio inquiry from ${payload.name}`,
      html: buildHtml(payload),
    }),
  });

  if (!response.ok) {
    throw new Error(`Resend HTTP ${response.status}`);
  }

  return 'resend';
}

async function sendViaBrevo(payload: ContactPayload): Promise<'brevo'> {
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'api-key': env.brevoApiKey,
    },
    body: JSON.stringify({
      sender: { email: env.brevoSenderEmail || env.notifyEmail, name: 'Portfolio Contact' },
      to: [{ email: env.notifyEmail }],
      replyTo: { email: payload.email, name: payload.name },
      subject: `Portfolio inquiry from ${payload.name}`,
      htmlContent: buildHtml(payload),
    }),
  });

  if (!response.ok) {
    throw new Error(`Brevo HTTP ${response.status}`);
  }

  return 'brevo';
}

export async function sendContactNotification(payload: ContactPayload): Promise<EmailResult> {
  if (!env.notifyEmail) {
    return { sent: false, provider: 'none' };
  }

  if (env.resendApiKey) {
    const provider = await sendViaResend(payload);
    return { sent: true, provider };
  }

  if (env.brevoApiKey) {
    const provider = await sendViaBrevo(payload);
    return { sent: true, provider };
  }

  return { sent: false, provider: 'none' };
}
