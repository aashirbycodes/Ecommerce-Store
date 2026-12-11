require('dotenv').config();
// Defaults so the project runs without a .env file (fine for local work).
process.env.MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/store';
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'dev-only-secret';
  console.warn('JWT_SECRET not set, using a default. Set a real one before deploying.');
}
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();
const allowed = [
  process.env.CLIENT_URL,
  'https://ecommerce-store-orcin-two.vercel.app',
  'http://localhost:3000',
]
  .filter(Boolean)
  .map((u) => u.replace(/\/$/, ''));
app.use(cors({ origin: allowed }));
app.use(express.json());
app.use(morgan('dev'));

// Connect to MongoDB on the first request (needed for Vercel / serverless).
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    res.status(500).json({ message: 'Database connection failed: ' + err.message });
  }
});

app.get('/', (req, res) => res.json({ ok: true, message: 'Store API is running' }));
app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));

app.use(notFound);
app.use(errorHandler);

// Local run: `npm run dev` or `npm start`. On Vercel the exported app is used instead.
if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  connectDB()
    .then(() => app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`)))
    .catch((err) => {
      console.error('MongoDB connection failed:', err.message);
      process.exit(1);
    });
}

module.exports = app;