import mongoose from 'mongoose';
import User from '../models/User.js';

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    const adminEmail = process.env.ADMIN_EMAIL;
    const existing = await User.findOne({ email: adminEmail });
 
    if (existing) { 
      console.log('Admin already exists');
    } else {
      await User.create({
        name: process.env.ADMIN_NAME,
        email: adminEmail,
        password: process.env.ADMIN_PASSWORD,
        role: 'admin',
        membership: 'pro',
      });
      console.log('Admin created');
    }
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

export default connectDB;
