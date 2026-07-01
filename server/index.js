
import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import dotenv from 'dotenv';

// Route Imports
import userRoutes from './routes/userRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

// import passwordResetRouter from "./routes/passwordReset.routes.js";


// Controller Imports
import { getBanners } from './controllers/bannerController.js'; 

// Load Environmental Environment Variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 6001;

// Connect to MongoDB Database First
// connectDB();

// Global Middleware Configs (Fixed Deprecation Warning & Modernized Parsers)
app.use(cors());
app.use(express.json({ limit: '30mb' }));
app.use(express.urlencoded({ limit: '30mb', extended: true }));

// REST API Base Route Mapping
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/admin', adminRoutes);
// app.use("/api/auth", passwordResetRouter);

// Public Assets Content Handlers
app.get('/api/banners', getBanners);

// Catch-All Global Operational Error Middleware Fallback (Optional but highly recommended)
app.use((err, req, res, next) => {
  console.error("Unhandleable operational exception caught:", err.stack);
  res.status(500).json({ message: "An internal server error occurred within the pipeline." });
});

try {
  await connectDB(); // Top-level await ensures DB is connected first!
  
  app.listen(PORT, () => {
    console.log(`🚀 Database connected & server safely tracking operations on port ${PORT}`);
  });
} catch (error) {
  console.error("❌ Database connection failed! Server shutting down...", error);
  process.exit(1); // Stop the server if the DB is down
}