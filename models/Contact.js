import mongoose from 'mongoose';

// A message sent from the Contact form (general enquiry or bulk / corporate order).
const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    email: { type: String, trim: true, lowercase: true, maxlength: 120 },
    city: { type: String, trim: true, maxlength: 100 },
    topic: { type: String, enum: ['general', 'bulk'], default: 'general' },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    handled: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('Contact', contactSchema);
