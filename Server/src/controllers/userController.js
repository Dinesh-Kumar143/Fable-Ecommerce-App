import User from '../models/User.js';

// ── USER PROFILE ──────────────────────────────────────────────────────────────

export const getProfile = async (req, res) => {
  // req.user is already populated by protect middleware (no password)
  res.json(req.user);
};

export const updateProfile = async (req, res) => {
  const user = await User.findById(req.user._id);
  const { name, email, avatar, address } = req.body;

  if (name) user.name = name;
  if (email) user.email = email;
  if (avatar) user.avatar = avatar;
  if (address) user.address = address;

  const updated = await user.save();
  res.json({
    id: updated._id,
    name: updated.name,
    email: updated.email,
    avatar: updated.avatar,
    address: updated.address,
    membership: updated.membership,
    role: updated.role,
  });
};

export const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id);

  const isMatch = await user.matchPassword(currentPassword);
  if (!isMatch) return res.status(400).json({ message: 'Current password is incorrect' });

  user.password = newPassword; // pre-save hook will hash it
  await user.save();
  res.json({ message: 'Password updated successfully' });
};

// ── WISHLIST ──────────────────────────────────────────────────────────────────

export const getWishlist = async (req, res) => {
  const user = await User.findById(req.user._id).populate(
    'wishlist',
    'title thumbnail price category availabilityStatus'
  );
  res.json(user.wishlist);
};

export const addToWishlist = async (req, res) => {
  const { productId } = req.body;
  if (!productId) return res.status(400).json({ message: 'Product ID is required' });

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $addToSet: { wishlist: productId } },
    { returnDocument: 'after' }
  ).populate('wishlist', 'title thumbnail price category availabilityStatus');

  res.json(user.wishlist);
};

export const removeFromWishlist = async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $pull: { wishlist: req.params.productId } },
    { returnDocument: 'after' }
  ).populate('wishlist', 'title thumbnail price category availabilityStatus');

  res.json(user.wishlist);
};

// ── ADMIN ─────────────────────────────────────────────────────────────────────

export const getAllUsers = async (_req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  res.json(users);
};

// Admin: users with order stats
export const getUsersWithStats = async (_req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 }).lean();

  const stats = await Promise.all(
    users.map(async (u) => {
      const Order = (await import('../models/Order.js')).default;
      const orders = await Order.find({ user: u._id, status: { $ne: 'cancelled' } });
      const totalRevenue = orders.reduce((s, o) => s + (o.total ?? 0), 0);
      return { ...u, id: u._id.toString(), orderCount: orders.length, totalRevenue };
    })
  );

  res.json(stats);
};

export const updateUserRole = async (req, res) => {
  const { role } = req.body;
  if (!['user', 'admin'].includes(role)) {
    return res.status(400).json({ message: 'Role must be "user" or "admin"' });
  }

  // Prevent admin from changing their own role
  if (req.params.id === req.user._id.toString()) {
    return res.status(400).json({ message: 'You cannot change your own role' });
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { returnDocument: 'after' }
  ).select('-password');

  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
};

export const deleteUser = async (req, res) => {
  // Prevent admin from deleting themselves
  if (req.params.id === req.user._id.toString()) {
    return res.status(400).json({ message: 'You cannot delete your own account' });
  }

  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ message: 'User removed' });
};
