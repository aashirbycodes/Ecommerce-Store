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
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000' }));
app.use(express.json());
app.use(morgan('dev'));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
connectDB().then(() =>
  app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`))
);
