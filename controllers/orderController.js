import Order from '../models/Order.js';
import Product from '../models/Product.js';

const makeOrderId = () => {
  const d = new Date();
  const stamp = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `GHF-${stamp}-${Math.floor(1000 + Math.random() * 9000)}`;
};

const parseGrams = (label = '') => {
  const s = String(label).toLowerCase();
  const kg = s.match(/([\d.]+)\s*kg/);
  if (kg) return Math.round(parseFloat(kg[1]) * 1000);
  const g = s.match(/([\d.]+)\s*(?:gm|g)\b/);
  return g ? Math.round(parseFloat(g[1])) : 100;
};

const calcDelivery = (totalGrams, subtotal, pincode = '') => {
  if (subtotal >= 999) return 0;
  const p = String(pincode).replace(/\D/g, '');
  const two = p.length >= 2 ? parseInt(p.slice(0, 2), 10) : 0;
  let base = 50;
  let extra = 20;
  if (two >= 60 && two <= 64) {
    base = 40;
    extra = 15;
  } else if ([50, 51, 52, 53, 56, 57, 58, 59, 67, 68, 69].includes(two)) {
    base = 60;
    extra = 20;
  } else if (p.length === 6) {
    base = 80;
    extra = 25;
  }
  const slabs = Math.max(0, Math.ceil(totalGrams / 500) - 1);
  return totalGrams > 0 ? base + slabs * extra : 0;
};

// POST /api/orders
// The client only sends {productId, variantId, quantity}. Prices, GST and delivery come from
// server-side calculations against database prices so totals cannot be tampered with.
export async function createOrder(req, res, next) {
  try {
    const { customer, items, paymentMethod, paymentChannel, notes } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }

    const orderItems = [];
    let subtotal = 0;
    let totalGrams = 0;

    for (const line of items) {
      const qty = Math.floor(Number(line.quantity));
      if (!qty || qty < 1 || qty > 50) {
        return res.status(400).json({ message: 'Invalid quantity' });
      }
      const product = await Product.findOne({ _id: line.productId, isActive: true });
      const variant = product?.variants.id(line.variantId);
      if (!product || !variant) {
        return res.status(400).json({ message: 'An item in your cart is no longer available' });
      }
      if (variant.stock < qty) {
        return res
          .status(400)
          .json({ message: `Only ${variant.stock} left of ${product.name} (${variant.label})` });
      }
      orderItems.push({
        product: product._id,
        name: product.name,
        variantLabel: variant.label,
        unitPrice: variant.price,
        quantity: qty,
      });
      subtotal += variant.price * qty;
      totalGrams += parseGrams(variant.label) * qty;
    }

    const gst = Math.round(subtotal * 0.05);
    const deliveryCharge = calcDelivery(totalGrams, subtotal, customer?.pincode);
    const total = subtotal + gst + deliveryCharge;
    const totalWeightKg = Number((totalGrams / 1000).toFixed(2));
    const allowedChannels = ['UPI', 'CARD', 'NETBANKING', 'WALLET', 'COD', 'ONLINE'];
    const method = paymentMethod === 'ONLINE' ? 'ONLINE' : 'COD';
    const channel = allowedChannels.includes(paymentChannel) ? paymentChannel : method;

    // Reserve stock only after every line has been validated.
    for (const line of items) {
      await Product.updateOne(
        { _id: line.productId, 'variants._id': line.variantId },
        { $inc: { 'variants.$.stock': -Math.floor(Number(line.quantity)) } }
      );
    }

    const order = await Order.create({
      orderId: makeOrderId(),
      customer,
      items: orderItems,
      subtotal,
      gst,
      deliveryCharge,
      totalWeightKg,
      total,
      paymentMethod: method,
      paymentChannel: channel,
      notes,
    });

    res.status(201).json({
      orderId: order.orderId,
      subtotal,
      gst,
      deliveryCharge,
      totalWeightKg,
      total: order.total,
      status: order.status,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/orders — admin
export async function listOrders(req, res, next) {
  try {
    res.json(await Order.find().sort({ createdAt: -1 }).limit(500));
  } catch (err) {
    next(err);
  }
}

// PATCH /api/orders/:id/status — admin
export async function updateOrderStatus(req, res, next) {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) {
    next(err);
  }
}
