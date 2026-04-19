import dotenv from 'dotenv';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import mongoose from 'mongoose';
import Product from '../models/Product.js';

dotenv.config();

const __dirname = dirname(fileURLToPath(import.meta.url));

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    // Read products.json from project root (3 levels up from src/config/)
    const filePath = join(__dirname, '../../../products.json');
    const { products } = JSON.parse(readFileSync(filePath, 'utf-8'));

    // Drop existing products to avoid duplicates on re-run
    await Product.deleteMany({});
    console.log('Existing products cleared');

    // Strip the numeric `id` field — MongoDB uses _id
    const cleaned = products.map(({ id, ...rest }) => rest);

    await Product.insertMany(cleaned);
    console.log(`${cleaned.length} products seeded successfully`);
  } catch (err) {
    console.error('Seeding failed:', err.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

seed();
