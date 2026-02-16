
import './config/env.js';
import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';

// Import routes
import authRoutes from './routes/authRoutes.js';
import vendorRoutes from './routes/vendorRoutes.js';
import requirementRoutes from './routes/requirementRoutes.js';
import vendorRequestRoutes from './routes/vendorRequestRoutes.js';
import proposalRoutes from './routes/proposalRoutes.js';
import agreementRoutes from './routes/agreementRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';

// Connect to database
connectDB();

// Initialize Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/requirements', requirementRoutes);
app.use('/api/vendor-requests', vendorRequestRoutes);
app.use('/api/proposals', proposalRoutes);
app.use('/api/agreements', agreementRoutes);
app.use('/api/payments', paymentRoutes);

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Server is running' });
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
