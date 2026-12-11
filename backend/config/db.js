const mongoose = require('mongoose');

let pending = null;

// Safe to call many times: connects once and reuses the connection.
module.exports = function connectDB() {
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  if (!pending) {
    pending = mongoose
      .connect(process.env.MONGO_URI)
      .then(() => console.log('MongoDB connected'))
      .catch((err) => {
        pending = null;
        throw err;
      });
  }
  return pending;
};