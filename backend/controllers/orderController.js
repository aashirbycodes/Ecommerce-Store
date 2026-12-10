const Order = require('../models/Order');
const Product = require('../models/Product');
const { asyncHandler } = require('../middleware/error');

const FREE_SHIPPING_ABOVE = 10000;
const SHIPPING_FEE = 250;

exports.create = asyncHandler(async (req, res) => {
  const { items, shippingAddress: a = {} } = req.body;
  if (!Array.isArray(items) || !items.length) {
    res.status(400);
    throw new Error('Your cart is empty');
  }
  if (!a.fullName || !a.phone || !a.address || !a.city) {
    res.status(400);
    throw new Error('Please fill in the full shipping address');
  }

  // Prices always come from the database, never from the browser.
  const lines = [];
  for (const it of items) {
    const product = await Product.findById(it._id);
    const qty = Math.max(1, parseInt(it.qty, 10) || 1);
    if (!product) {
      res.status(404);
      throw new Error('A product in your cart is no longer available');
    }
    if (product.stock < qty) {
      res.status(400);
      throw new Error(`Only ${product.stock} left of ${product.name}`);
    }
    lines.push({ product, qty });
  }

  const itemsPrice = lines.reduce((s, l) => s + l.product.price * l.qty, 0);
  const shippingPrice = itemsPrice >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;

  const order = await Order.create({
    user: req.user._id,
    items: lines.map(({ product, qty }) => ({
      product: product._id,
      name: product.name,
      image: product.image,
      price: product.price,
      qty,
    })),
    shippingAddress: {
      fullName: a.fullName,
      phone: a.phone,
      address: a.address,
      city: a.city,
    },
    paymentMethod: 'COD',
    itemsPrice,
    shippingPrice,
    totalPrice: itemsPrice + shippingPrice,
  });

  for (const { product, qty } of lines) {
    product.stock -= qty;
    await product.save();
  }
  res.status(201).json(order);
});

exports.mine = asyncHandler(async (req, res) => {
  res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }));
});

exports.all = asyncHandler(async (req, res) => {
  res.json(await Order.find().populate('user', 'name email').sort({ createdAt: -1 }));
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  const next = req.body.status;
  if (!Order.schema.path('status').enumValues.includes(next)) {
    res.status(400);
    throw new Error('Invalid status');
  }
  if (next === 'Cancelled' && order.status !== 'Cancelled') {
    for (const it of order.items) {
      await Product.findByIdAndUpdate(it.product, { $inc: { stock: it.qty } });
    }
  }
  order.status = next;
  await order.save();
  res.json(order);
});
