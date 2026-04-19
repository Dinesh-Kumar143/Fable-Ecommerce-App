import Cart from '../models/Cart.js';

export const getCart = async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id })
    .populate('items.product', 'title thumbnail price availabilityStatus');
  res.json(cart || { items: [] });
};

export const addToCart = async (req, res) => {
  const { product, title, thumbnail, variant = '', price, qty = 1 } = req.body;

  if (!product) return res.status(400).json({ message: 'Product ID is required' });
  if (qty < 1) return res.status(400).json({ message: 'Quantity must be at least 1' });

  let cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    cart = await Cart.create({
      user: req.user._id,
      items: [{ product, title, thumbnail, variant, price, qty }],
    });
    return res.status(201).json(cart);
  }

  const existing = cart.items.find(
    (i) => i.product.toString() === product && (i.variant ?? '') === variant
  );

  if (existing) {
    existing.qty += qty;
  } else {
    cart.items.push({ product, title, thumbnail, variant, price, qty });
  }

  await cart.save();
  res.json(cart);
};

export const updateCartItem = async (req, res) => {
  const { itemId } = req.params;
  const { qty } = req.body;

  if (!qty || qty < 1) return res.status(400).json({ message: 'Quantity must be at least 1' });

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return res.status(404).json({ message: 'Cart not found' });

  const item = cart.items.id(itemId);
  if (!item) return res.status(404).json({ message: 'Item not found' });

  item.qty = qty;
  await cart.save();
  res.json(cart);
};

export const removeFromCart = async (req, res) => {
  const { itemId } = req.params;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return res.status(404).json({ message: 'Cart not found' });

  cart.items.pull({ _id: itemId });
  await cart.save();
  res.json(cart);
};

export const clearCart = async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
  res.json({ message: 'Cart cleared' });
};
