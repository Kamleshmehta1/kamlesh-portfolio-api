import dotenv from 'dotenv';

dotenv.config();

function parseOrigins(raw: string | undefined): string[] {
  const fallback = 'https://kamleshmehta1.github.io,http://localhost:5173,http://127.0.0.1:4173';
  return (raw || fallback)
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export interface EnvConfig {
  port: number;
  nodeEnv: string;
  mongoUri: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  allowedOrigins: string[];
  adminEmail: string;
  adminPassword: string;
  notifyEmail: string;
  emailFrom: string;
  resendApiKey: string;
  brevoApiKey: string;
  brevoSenderEmail: string;
}

export const env: EnvConfig = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  allowedOrigins: parseOrigins(process.env.ALLOWED_ORIGINS),
  adminEmail: (process.env.ADMIN_EMAIL || '').trim().toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || '',
  notifyEmail: (process.env.NOTIFY_EMAIL || process.env.ADMIN_EMAIL || '').trim(),
  emailFrom: process.env.EMAIL_FROM || 'Portfolio <onboarding@resend.dev>',
  resendApiKey: process.env.RESEND_API_KEY || '',
  brevoApiKey: process.env.BREVO_API_KEY || '',
  brevoSenderEmail: process.env.BREVO_SENDER_EMAIL || '',
};
