import Contact from '../models/Contact.js';

// POST /api/contact (public, rate limited)
export async function sendMessage(req, res, next) {
  try {
    const { name, phone, email, city, topic, message } = req.body;
    await Contact.create({ name, phone, email, city, topic: topic === 'bulk' ? 'bulk' : 'general', message });
    res.status(201).json({ message: 'Thank you! We will get back to you shortly.' });
  } catch (err) {
    next(err);
  }
}

// GET /api/contact (admin)
export async function listMessages(req, res, next) {
  try {
    res.json(await Contact.find().sort({ createdAt: -1 }).limit(300));
  } catch (err) {
    next(err);
  }
}

// PATCH /api/contact/:id (admin) — mark handled / unhandled
export async function toggleHandled(req, res, next) {
  try {
    const m = await Contact.findByIdAndUpdate(req.params.id, { handled: !!req.body.handled }, { new: true });
    if (!m) return res.status(404).json({ message: 'Message not found' });
    res.json(m);
  } catch (err) {
    next(err);
  }
}
