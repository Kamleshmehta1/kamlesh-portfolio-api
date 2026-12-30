import { Message } from '../models/Message.js';
import { sendContactNotification } from '../services/emailService.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function createMessage(req, res, next) {
  try {
    if (req.body?.website) {
      return res.status(201).json({ ok: true, emailSent: false });
    }

    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const message = String(req.body?.message || '').trim();

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required.' });
    }

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const saved = await Message.create({ name, email, message });

    let emailResult = { sent: false, provider: 'none' };
    try {
      emailResult = await sendContactNotification({ name, email, message });
      if (emailResult.sent) {
        saved.emailSent = true;
        saved.emailProvider = emailResult.provider;
        await saved.save();
      }
    } catch {
      emailResult = { sent: false, provider: 'failed' };
    }

    return res.status(201).json({
      ok: true,
      id: saved._id.toString(),
      emailSent: emailResult.sent,
    });
  } catch (error) {
    return next(error);
  }
}

export async function listMessages(_req, res, next) {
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

export async function toggleMessageRead(req, res, next) {
  try {
    const doc = await Message.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Message not found.' });
    doc.read = typeof req.body?.read === 'boolean' ? req.body.read : !doc.read;
    await doc.save();
    return res.json({ ok: true, id: doc._id.toString(), read: doc.read });
  } catch (error) {
    return next(error);
  }
}

export async function deleteMessage(req, res, next) {
  try {
    const doc = await Message.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Message not found.' });
    return res.json({ ok: true, id: req.params.id });
  } catch (error) {
    return next(error);
  }
}
