import dotenv from 'dotenv';

dotenv.config();

const DEV_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
  'http://localhost:4174',
  'http://127.0.0.1:4174',
];

function parseOrigins(raw: string | undefined, nodeEnv: string): string[] {
  const fallback = 'https://kamleshmehta1.github.io';
  const configured = (raw || fallback)
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (nodeEnv === 'production') {
    return configured;
  }

  return Array.from(new Set([...configured, ...DEV_ORIGINS]));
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

const nodeEnv = process.env.NODE_ENV || 'development';

export const env: EnvConfig = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  mongoUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  allowedOrigins: parseOrigins(process.env.ALLOWED_ORIGINS, nodeEnv),
  adminEmail: (process.env.ADMIN_EMAIL || '').trim().toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || '',
  notifyEmail: (process.env.NOTIFY_EMAIL || process.env.ADMIN_EMAIL || '').trim(),
  emailFrom: process.env.EMAIL_FROM || 'Portfolio <onboarding@resend.dev>',
  resendApiKey: process.env.RESEND_API_KEY || '',
  brevoApiKey: process.env.BREVO_API_KEY || '',
  brevoSenderEmail: process.env.BREVO_SENDER_EMAIL || '',
};
