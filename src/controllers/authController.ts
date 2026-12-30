import bcrypt from 'bcryptjs';
import type { NextFunction, Request, Response } from 'express';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const email = String(body.email ?? '').trim().toLowerCase();
    const password = String(body.password ?? '');

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    if (!env.jwtSecret) {
      res.status(500).json({ error: 'JWT_SECRET is not configured on the server.' });
      return;
    }

    const admin = await Admin.findOne({ email });
    if (!admin) {
      res.status(401).json({ error: 'Invalid credentials.' });
      return;
    }

    const matched = await bcrypt.compare(password, admin.passwordHash);
    if (!matched) {
      res.status(401).json({ error: 'Invalid credentials.' });
      return;
    }

    const signOptions: SignOptions = {
      expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
    };

    const token = jwt.sign(
      { sub: admin._id.toString(), email: admin.email, name: admin.name },
      env.jwtSecret,
      signOptions
    );

    res.json({
      token,
      admin: { email: admin.email, name: admin.name },
    });
  } catch (error) {
    next(error);
  }
}

export function getMe(req: Request, res: Response): void {
  res.json({
    admin: {
      email: req.admin?.email ?? '',
      name: req.admin?.name ?? '',
    },
  });
}
