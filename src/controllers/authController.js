import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';

export async function login(req, res, next) {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    if (!env.jwtSecret) {
      return res.status(500).json({ error: 'JWT_SECRET is not configured on the server.' });
    }

    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const matched = await bcrypt.compare(password, admin.passwordHash);
    if (!matched) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const token = jwt.sign(
      { sub: admin._id.toString(), email: admin.email, name: admin.name },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn }
    );

    return res.json({
      token,
      admin: { email: admin.email, name: admin.name },
    });
  } catch (error) {
    return next(error);
  }
}

export function getMe(req, res) {
  res.json({
    admin: { email: req.admin.email, name: req.admin.name },
  });
}
