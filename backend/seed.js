require('dotenv').config();
process.env.MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/store';
const mongoose = require('mongoose');
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');

const products = [
  // Jackets
  { name: 'Harbor Bomber Jacket', brand: 'Northline', category: 'Jackets', price: 12500, stock: 18, featured: true, image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=85', description: 'Water-resistant shell with a ribbed collar and two zip pockets. Light enough for autumn evenings.' },
  { name: 'Trailhead Puffer', brand: 'Northline', category: 'Jackets', price: 18900, stock: 10, image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=85', description: 'Quilted puffer with a recycled fill. Packs into its own pocket.' },
  { name: 'Denim Trucker Jacket', brand: 'Brookfield', category: 'Jackets', price: 8900, stock: 25, image: 'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=900&q=85', description: 'Mid-weight denim with copper buttons. Softens with every wash.' },
  { name: 'Leather Biker Jacket', brand: 'Brookfield', category: 'Jackets', price: 32000, stock: 6, featured: true, image: 'https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=900&q=85', description: 'Full-grain leather with an asymmetric zip and a quilted lining.' },
  // Shoes
  { name: 'Court Classic Sneakers', brand: 'Stride', category: 'Shoes', price: 9500, stock: 30, featured: true, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85', description: 'Clean leather upper on a cushioned rubber sole. Goes with everything.' },
  { name: 'Trail Runner Pro', brand: 'Stride', category: 'Shoes', price: 14500, stock: 14, image: 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=900&q=85', description: 'Deep-lug outsole and a breathable mesh upper for rough ground.' },
  { name: 'Suede Chelsea Boots', brand: 'Calder', category: 'Shoes', price: 16800, stock: 9, image: 'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&w=900&q=85', description: 'Suede ankle boots with elastic side panels and a stacked heel.' },
  { name: 'Everyday Canvas Low', brand: 'Calder', category: 'Shoes', price: 5200, stock: 40, image: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=900&q=85', description: 'Lightweight canvas sneakers for hot days.' },
  // Watches
  { name: 'Meridian Automatic', brand: 'Tidewell', category: 'Watches', price: 38000, stock: 5, featured: true, image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=900&q=85', description: 'Self-winding movement, sapphire crystal and a 40 mm steel case.' },
  { name: 'Field Chronograph', brand: 'Tidewell', category: 'Watches', price: 21500, stock: 8, image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=900&q=85', description: 'Three-dial chronograph with a leather strap and 50 m water resistance.' },
  { name: 'Slate Minimal Quartz', brand: 'Oren', category: 'Watches', price: 9800, stock: 20, image: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=900&q=85', description: 'Slim dial, mesh strap, no clutter.' },
  { name: 'Digital Sport Watch', brand: 'Oren', category: 'Watches', price: 6500, stock: 35, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85', description: 'Backlit display, stopwatch and 100 m water resistance.' },
  // Perfumes
  { name: 'Oud Nights 50ml', brand: 'Atelier Sama', category: 'Perfumes', price: 11500, stock: 15, featured: true, image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=85', description: 'Warm oud with saffron and a trace of leather. Long lasting.' },
  { name: 'Citrus Grove 100ml', brand: 'Atelier Sama', category: 'Perfumes', price: 8200, stock: 22, image: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=85', description: 'Bergamot, mandarin and green tea. Bright and clean.' },
  { name: 'Amber Musk 75ml', brand: 'Velour', category: 'Perfumes', price: 9900, stock: 16, image: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=900&q=85', description: 'Soft amber over white musk. Close to the skin.' },
  { name: 'Rose Cedar 50ml', brand: 'Velour', category: 'Perfumes', price: 10500, stock: 12, image: 'https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?auto=format&fit=crop&w=900&q=85', description: 'Damask rose balanced by dry cedarwood.' },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([Product.deleteMany(), Order.deleteMany(), User.deleteMany({ isAdmin: true })]);
  await Product.insertMany(products);
  await User.create({ name: 'Store Admin', email: 'admin@store.com', password: 'admin123', isAdmin: true });
  console.log(`Seeded ${products.length} products.`);
  console.log('Admin login: admin@store.com / admin123  (change this after first login)');
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
