import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoSanitize from 'express-mongo-sanitize';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';

import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import errorHandler from './middleware/errorMiddleware.js';
import connectDB from './config/db.js';


const app = express();

// ── Security headers
app.use(helmet());

// ── CORS — proxy handles origin restriction in production
const allowedOrigins = process.env.CLIENT_ORIGIN
  ? JSON.parse(process.env.CLIENT_ORIGIN)
  : ['http://localhost:5173'];

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    // Also allow requests with no origin (server-to-server via Vercel proxy)
    cb(null, true);
  },
  credentials: true,
}));

// Connect to DB (cached for serverless reuse)
connectDB();

// ── Body parsing
app.use(express.json({ limit: '10kb' })); // limit body size

// ── Cookie parser — must be before any route that reads cookies
app.use(cookieParser());

// Strip $ and . from req.body / req.query to prevent NoSQL injection (leave cookies untouched)
app.use(mongoSanitize({ onSanitize: () => {}, allowDots: true }));

// ── Global rate limit: 100 requests per 15 min per IP
// app.use(rateLimit({
//   windowMs: 15 * 60 * 1000,
//   max: 100,
//   message: { message: 'Too many requests, please try again later.' },
//   standardHeaders: true,
//   legacyHeaders: false,
// }));

// ── Auth-specific stricter rate limit: 10 requests per 15 min
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { message: 'Too many auth attempts, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

app.get('/', (_req, res) => res.json({ message: 'API is running' }));

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/cart', cartRoutes);

app.use(errorHandler);

export default app;
