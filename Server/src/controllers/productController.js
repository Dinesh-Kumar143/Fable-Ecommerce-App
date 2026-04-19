import Product from '../models/Product.js';

// ── PUBLIC ────────────────────────────────────────────────────────────────────

export const getProducts = async (req, res) => {
  const {
    category, brand, minPrice, maxPrice,
    tag, search, availabilityStatus,
    page = 1, limit = 12,
  } = req.query;

  // Public always excludes archived products
  const filter = { archived: { $ne: true } };

  if (category) filter.category = category;
  if (brand) filter.brand = brand;
  if (availabilityStatus) filter.availabilityStatus = availabilityStatus;
  if (tag) filter.tags = tag;
  if (minPrice || maxPrice) {
    filter.price = {
      ...(minPrice && { $gte: Number(minPrice) }),
      ...(maxPrice && { $lte: Number(maxPrice) }),
    };
  }
  if (search) {
    const re = new RegExp(search, 'i');
    filter.$or = [{ title: re }, { description: re }, { category: re }, { brand: re }];
  }

  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .select('-reviews')
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.json({ products, total, page: Number(page), pages: Math.ceil(total / limit) });
};

export const getProductById = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
};

export const getCategories = async (_req, res) => {
  const categories = await Product.distinct('category', { archived: { $ne: true } });
  res.json(categories);
};

// ── ADMIN ─────────────────────────────────────────────────────────────────────

// Admin: get ALL products including archived, with pagination
export const getAllProductsAdmin = async (req, res) => {
  const { page = 1, limit = 20, search, category } = req.query;
  const filter = {};
  if (category) filter.category = category;
  if (search) {
    const re = new RegExp(search, 'i');
    filter.$or = [{ title: re }, { description: re }, { category: re }, { brand: re }];
  }

  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .select('-reviews')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.json({ products, total, page: Number(page), pages: Math.ceil(total / limit) });
};

export const createProduct = async (req, res) => {
  const product = await Product.create(req.body);
  res.status(201).json(product);
};

export const updateProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });

  Object.assign(product, req.body);

  // Recalculate effective price when discount changes
  if (req.body.discountPercentage !== undefined) {
    product.discountPercentage = req.body.discountPercentage;
  }

  const updated = await product.save();
  res.json(updated);
};

export const deleteProduct = async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json({ message: 'Product removed' });
};

export const toggleArchive = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  product.archived = !product.archived;
  await product.save();
  res.json({ archived: product.archived, message: product.archived ? 'Product archived' : 'Product restored' });
};
