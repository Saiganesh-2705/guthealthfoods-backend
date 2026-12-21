// Usage: npm run seed
// Wipes products and re-creates the 9 catalog items, and makes sure the admin user exists.
// Prices are placeholders in INR — edit them in the Admin panel or MongoDB Atlas.
import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import Product from './models/Product.js';
import User from './models/User.js';

const NO_OIL = 'Oil-free';
const NO_FRY = 'No deep fry';
const NO_SUGAR = 'No added sugar';

const products = [
  {
    name: 'Pepper Cashew & Pumpkin Seed',
    category: 'roasted',
    tagline: 'High-protein crunch, roasted dry.',
    description:
      'Broken cashews and pumpkin seeds dry-roasted with a pinch of black pepper. Crunchy, protein-rich and made without a drop of oil.',
    ingredients: ['Broken Cashew', 'Pumpkin Seeds', 'Black Pepper', 'Rock Salt'],
    badges: [NO_OIL, NO_FRY, 'High protein'],
    highlights: ['High in plant protein', 'Magnesium & zinc from pumpkin seeds', 'Oil-free roasted crunch'],
    variants: [
      { label: '100g', price: 160 },
      { label: '200g', price: 310 },
    ],
    featured: true,
  },
  {
    name: 'Spicy Nuts and Seeds Mix',
    category: 'roasted',
    tagline: 'Five nuts & seeds, one spicy handful.',
    description:
      'A hearty ready-to-eat mixture of peanut, almond, sunflower and pumpkin seeds with sweet raisins and warm spices. Roasted, never fried.',
    ingredients: ['Peanut', 'Almond', 'Sunflower Seeds', 'Pumpkin Seeds', 'Raisin', 'Spices'],
    badges: [NO_OIL, NO_FRY],
    highlights: ['Healthy fats & fibre', 'Vitamin E from almonds & sunflower seeds', 'Perfect desk-drawer snack'],
    variants: [
      { label: '100g', price: 130 },
      { label: '200g', price: 250 },
    ],
    featured: true,
  },
  {
    name: 'Roasted Pepper Cashew',
    category: 'roasted',
    tagline: 'Dry-roasted with black pepper. Zero oil.',
    description:
      'Broken cashews dry-roasted with freshly ground black pepper. Buttery, peppery and completely oil-free.',
    ingredients: ['Broken Cashew', 'Black Pepper', 'Rock Salt'],
    badges: [NO_OIL, NO_FRY],
    highlights: ['Heart-friendly fats', 'Copper & magnesium', 'Zero oil'],
    variants: [
      { label: '100g', price: 170 },
      { label: '200g', price: 330 },
    ],
    featured: true,
  },
  {
    name: 'Roasted Peanut',
    category: 'roasted',
    tagline: 'Simple, honest, dry-roasted.',
    description: 'Classic peanuts, slow dry-roasted until golden. No oil, no frying, just crunch.',
    ingredients: ['Peanut', 'Rock Salt'],
    badges: [NO_OIL, NO_FRY, 'High protein'],
    highlights: ['Plant protein', 'Niacin & folate', 'Budget-friendly everyday snack'],
    variants: [
      { label: '100g', price: 55 },
      { label: '200g', price: 100 },
    ],
  },
  {
    name: 'Peanut Ball and Seeds Laddu',
    category: 'laddu',
    tagline: 'Naturally sweetened with dates.',
    description:
      'Soft laddus rolled from peanut, almond, seeds and dates. Sweetness comes only from dates and raisins. No sugar, no jaggery.',
    ingredients: ['Peanut', 'Almond', 'Sunflower Seed', 'Flax Seed', 'Raisin', 'Dates'],
    badges: [NO_SUGAR, NO_OIL],
    highlights: ['Naturally sweetened', 'Omega-3 from flax seeds', 'Energy-dense and filling'],
    variants: [
      { label: '100g', price: 110 },
      { label: '200g', price: 220 },
    ],
    featured: true,
  },
  {
    name: 'Greengram Laddu',
    category: 'laddu',
    tagline: 'Moong goodness in a 20g bite.',
    description:
      'Soft laddus made with greengram, almonds, flax seeds, raisins and dates. Each laddu is 20g, so pick one to try or a pack to share.',
    ingredients: ['Greengram', 'Almond', 'Flax Seed', 'Raisin', 'Dates'],
    badges: [NO_SUGAR, NO_OIL],
    highlights: ['Plant protein from moong', 'Fibre-rich', 'Gentle on the gut'],
    variants: [
      { label: '20g (1 laddu)', price: 25 },
      { label: '100g (5 laddus)', price: 115 },
      { label: '200g (10 laddus)', price: 220 },
    ],
  },
  {
    name: 'Flax Seed Laddu',
    category: 'laddu',
    tagline: 'Omega-3 laddus, no sugar.',
    description:
      'Flax seeds and roasted gram bound with dates and almonds into a wholesome laddu. No added sugar.',
    ingredients: ['Flax Seed', 'Roasted Gram', 'Almond', 'Dates', 'Raisin'],
    badges: [NO_SUGAR, NO_OIL],
    highlights: ['Rich in omega-3 (ALA)', 'High fibre for digestion', 'Naturally sweet'],
    variants: [
      { label: '100g', price: 120 },
      { label: '200g', price: 230 },
    ],
  },
  {
    name: 'Sprouted Dry Green Gram Mixture',
    category: 'sprouted',
    tagline: 'Sprouted first, then dry-roasted.',
    description:
      'Green gram is sprouted for easier digestion, then dry-roasted with almonds, raisins and light spices for a light, crunchy mixture.',
    ingredients: ['Sprouted Green Gram', 'Almond', 'Raisin', 'Spices'],
    badges: ['Sprouted', NO_OIL, NO_FRY],
    highlights: ['Sprouting boosts digestibility', 'Light on the stomach', 'Protein and fibre'],
    variants: [
      { label: '100g', price: 100 },
      { label: '200g', price: 195 },
    ],
    featured: true,
  },
  {
    name: 'Flaxseed & Raisin Mix',
    category: 'roasted',
    tagline: 'Fibre, healthy fats and antioxidants.',
    description:
      'Rich in fibre, healthy fats and natural antioxidants. Just roasted flax seeds and juicy raisins, a simple gut-friendly combo.',
    ingredients: ['Flax Seeds', 'Raisins'],
    badges: [NO_OIL, 'Gut friendly'],
    highlights: ['Rich in fibre', 'Healthy omega-3 fats', 'Natural antioxidants'],
    variants: [
      { label: '100g', price: 115 },
      { label: '200g', price: 220 },
    ],
  },
];

const slugify = (s) =>
  s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

async function run() {
  await connectDB();

  await Product.deleteMany({});
  await Product.insertMany(
    products.map((p, i) => ({ ...p, slug: slugify(p.name), sortOrder: i }))
  );
  console.log(`Seeded ${products.length} products`);

  const email = (process.env.ADMIN_EMAIL || 'admin@guthealthfoods.com').toLowerCase();
  const existing = await User.findOne({ email });
  if (existing) {
    console.log(`Admin ${email} already exists (password left unchanged)`);
  } else {
    await User.create({ email, password: process.env.ADMIN_PASSWORD || 'ChangeMe123!' });
    console.log(`Created admin ${email}`);
  }

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
