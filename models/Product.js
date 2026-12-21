import mongoose from 'mongoose';

// One purchasable size/pack of a product, e.g. "100g" or "1 Laddu (20g)".
const variantSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 }, // in INR
    stock: { type: Number, default: 100, min: 0 },
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    category: {
      type: String,
      enum: ['roasted', 'laddu', 'sprouted'],
      required: true,
    },
    tagline: { type: String, default: '' },
    description: { type: String, default: '' },
    ingredients: [{ type: String }],
    badges: [{ type: String }], // e.g. "Oil-free", "No added sugar"
    highlights: [{ type: String }], // nutritional highlights
    image: { type: String, default: '' },
    images: [{ type: String }],
    variants: {
      type: [variantSchema],
      validate: (v) => v.length > 0,
    },
    featured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Product', productSchema);
