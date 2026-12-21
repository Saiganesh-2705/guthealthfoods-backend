import Subscriber from '../models/Subscriber.js';

// POST /api/subscribers
export async function subscribe(req, res, next) {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email' });
    }
    // Idempotent: subscribing twice is not an error from the visitor's point of view.
    await Subscriber.updateOne({ email }, { email }, { upsert: true });
    res.status(201).json({ message: 'Thanks for subscribing!' });
  } catch (err) {
    next(err);
  }
}
