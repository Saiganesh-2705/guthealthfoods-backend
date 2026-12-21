import Product from '../models/Product.js';

const slugify = (s) =>
  s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// GET /api/products?category=laddu  — public, only active products
export async function listProducts(req, res, next) {
  try {
    const filter = { isActive: true };
    if (req.query.category && req.query.category !== 'all') filter.category = req.query.category;
    const products = await Product.find(filter).sort({ sortOrder: 1, createdAt: 1 });
    res.json(products);
  } catch (err) {
    next(err);
  }
}

// GET /api/products/:idOrSlug
export async function getProduct(req, res, next) {
  try {
    const { idOrSlug } = req.params;
    const isId = /^[0-9a-fA-F]{24}$/.test(idOrSlug);
    const product = await Product.findOne(isId ? { _id: idOrSlug } : { slug: idOrSlug });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    next(err);
  }
}

// GET /api/products/admin/all — admin sees inactive ones too
export async function listAllProducts(req, res, next) {
  try {
    res.json(await Product.find().sort({ sortOrder: 1, createdAt: 1 }));
  } catch (err) {
    next(err);
  }
}

// POST /api/products
export async function createProduct(req, res, next) {
  try {
    const body = { ...req.body };
    body.slug = body.slug ? slugify(body.slug) : slugify(body.name || '');
    res.status(201).json(await Product.create(body));
  } catch (err) {
    next(err);
  }
}

// PUT /api/products/:id
export async function updateProduct(req, res, next) {
  try {
    const body = { ...req.body };
    if (body.slug) body.slug = slugify(body.slug);
    const product = await Product.findByIdAndUpdate(req.params.id, body, {
      new: true,
      runValidators: true,
    });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    next(err);
  }
}

// DELETE /api/products/:id
export async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted' });
  } catch (err) {
    next(err);
  }
}

// POST /api/products/upload — returns the public URL of the stored image
export function uploadImage(req, res) {
  if (!req.file) return res.status(400).json({ message: 'No image received' });
  res.status(201).json({ url: `/uploads/${req.file.filename}` });
}
