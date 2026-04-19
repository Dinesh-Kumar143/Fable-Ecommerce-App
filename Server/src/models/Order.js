import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  title: String,
  thumbnail: String,
  variant: String,
  price: Number,
  qty: { type: Number, default: 1 },
});

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [orderItemSchema],
    shippingAddress: {
      firstName: String,
      lastName: String,
      email: String,
      address: String,
      city: String,
      postalCode: String,
    },
    paymentMethod: { type: String, default: 'card' },
    subtotal: { type: Number, required: true },
    shippingCost: { type: Number, default: 25 },
    tax: { type: Number, default: 0 },
    total: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'processing', 'in_transit', 'delivered', 'cancelled'],
      default: 'pending',
    },
    progress: { type: Number, default: 0 },
    estimatedDelivery: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
