import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  rating: { type: Number, required: true },
  comment: String,
  date: { type: Date, default: Date.now },
  reviewerName: String,
  reviewerEmail: String,
});

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    category: { type: String, required: true },
    price: { type: Number, required: true },
    discountPercentage: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    stock: { type: Number, default: 0 },
    tags: [{ type: String }],
    brand: { type: String, default: '' },
    sku: { type: String },
    weight: { type: Number },
    dimensions: {
      width: Number,
      height: Number,
      depth: Number,
    },
    warrantyInformation: { type: String },
    shippingInformation: { type: String },
    availabilityStatus: {
      type: String,
      enum: ['In Stock', 'Low Stock', 'Out of Stock'],
      default: 'In Stock',
    },
    reviews: [reviewSchema],
    returnPolicy: { type: String },
    minimumOrderQuantity: { type: Number, default: 1 },
    meta: {
      createdAt: Date,
      updatedAt: Date,
      barcode: String,
      qrCode: String,
    },
    images: [{ type: String }],
    thumbnail: { type: String },
    archived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// text index for search
productSchema.index({ title: 'text', description: 'text', category: 'text', brand: 'text' });

export default mongoose.model('Product', productSchema);
