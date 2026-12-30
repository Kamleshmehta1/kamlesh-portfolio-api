import type { NextFunction, Request, Response } from 'express';
import { Message } from '../models/Message.js';
import { sendContactNotification } from '../services/emailService.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function createMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = (req.body ?? {}) as Record<string, unknown>;
    if (body.website) {
      res.status(201).json({ ok: true, emailSent: false });
      return;
    }

    const name = String(body.name ?? '').trim();
    const email = String(body.email ?? '').trim().toLowerCase();
    const message = String(body.message ?? '').trim();

    if (!name || !email || !message) {
      res.status(400).json({ error: 'Name, email, and message are required.' });
      return;
    }

    if (!EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const saved = await Message.create({ name, email, message });

    let emailSent = false;
    try {
      const result = await sendContactNotification({ name, email, message });
      emailSent = result.sent;
      if (result.sent) {
        saved.emailSent = true;
        saved.emailProvider = result.provider;
        await saved.save();
      }
    } catch {
      saved.emailProvider = 'failed';
      await saved.save();
    }

    res.status(201).json({
      ok: true,
      id: saved._id.toString(),
      emailSent,
    });
  } catch (error) {
    next(error);
  }
}

export async function listMessages(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const items = await Message.find().sort({ createdAt: -1 }).limit(100).lean();
    res.json(
      items.map((item) => ({
        id: item._id.toString(),
        name: item.name,
        email: item.email,
        message: item.message,
        read: item.read,
        emailSent: item.emailSent,
        emailProvider: item.emailProvider,
        createdAt: item.createdAt,
      }))
    );
  } catch (error) {
    next(error);
  }
}

export async function toggleMessageRead(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const doc = await Message.findById(req.params.id);
    if (!doc) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    const body = (req.body ?? {}) as Record<string, unknown>;
    doc.read = typeof body.read === 'boolean' ? body.read : !doc.read;
    await doc.save();
    res.json({ ok: true, id: doc._id.toString(), read: doc.read });
  } catch (error) {
    next(error);
  }
}

export async function deleteMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const doc = await Message.findByIdAndDelete(req.params.id);
    if (!doc) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    res.json({ ok: true, id: req.params.id });
  } catch (error) {
    next(error);
  }
}
