import Order from '../models/Order.js';
import Product from '../models/Product.js';

const makeOrderId = () => {
  const d = new Date();
  const stamp = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `GHF-${stamp}-${Math.floor(1000 + Math.random() * 9000)}`;
};

// POST /api/orders
// The client only sends {productId, variantId, quantity}. Prices come from the
// database, so nobody can tamper with the total from the browser.
export async function createOrder(req, res, next) {
  try {
    const { customer, items, paymentMethod, notes } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }

    const orderItems = [];
    let total = 0;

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
      total += variant.price * qty;
    }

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
      total,
      paymentMethod: paymentMethod === 'ONLINE' ? 'ONLINE' : 'COD',
      notes,
    });

    res.status(201).json({ orderId: order.orderId, total: order.total, status: order.status });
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
