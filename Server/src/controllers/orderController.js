import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

const VALID_STATUSES = ['pending', 'processing', 'in_transit', 'delivered', 'cancelled'];

// ── USER ──────────────────────────────────────────────────────────────────────

export const createOrder = async (req, res) => {
  const { items, shippingAddress, paymentMethod } = req.body;
  if (!items?.length) return res.status(400).json({ message: 'No items in order' });

  // Recalculate totals server-side — never trust client prices
  let subtotal = 0;
  const verifiedItems = await Promise.all(
    items.map(async (item) => {
      const product = await Product.findById(item.product).select('price title thumbnail');
      if (!product) throw new Error(`Product ${item.product} not found`);
      subtotal += product.price * item.qty;
      return {
        product: product._id,
        title: product.title,
        thumbnail: product.thumbnail,
        variant: item.variant || '',
        price: product.price,
        qty: item.qty,
      };
    })
  );

  const shippingCost = 25;
  const tax = parseFloat((subtotal * 0.08).toFixed(2));
  const total = parseFloat((subtotal + shippingCost + tax).toFixed(2));

  const order = await Order.create({
    user: req.user._id,
    items: verifiedItems,
    shippingAddress,
    paymentMethod: paymentMethod || 'card',
    subtotal,
    shippingCost,
    tax,
    total,
  });

  // Clear the user's cart after successful order
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });

  res.status(201).json(order);
};

export const getMyOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
};

export const getOrderById = async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order || order.user.toString() !== req.user._id.toString()) {
    return res.status(404).json({ message: 'Order not found' });
  }
  res.json(order);
};

// ── ADMIN ─────────────────────────────────────────────────────────────────────

export const getAllOrders = async (_req, res) => {
  const orders = await Order.find()
    .populate('user', 'name email')
    .sort({ createdAt: -1 });
  res.json(orders);
};

export const updateOrderStatus = async (req, res) => {
  const { status, progress, estimatedDelivery } = req.body;

  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ message: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}` });
  }

  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });

  order.status = status;
  if (progress !== undefined) order.progress = progress;
  if (estimatedDelivery) order.estimatedDelivery = new Date(estimatedDelivery);

  const updated = await order.save();
  res.json(updated);
};
