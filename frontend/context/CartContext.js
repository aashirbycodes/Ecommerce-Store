'use client';
import { createContext, useContext, useEffect, useState } from 'react';

const Ctx = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('cart');
      if (saved) setItems(JSON.parse(saved));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem('cart', JSON.stringify(items));
  }, [items, loaded]);

  const add = (p, qty = 1) =>
    setItems((cur) => {
      const found = cur.find((i) => i._id === p._id);
      if (found) {
        return cur.map((i) =>
          i._id === p._id ? { ...i, qty: Math.min(i.qty + qty, p.stock || 99) } : i
        );
      }
      return [
        ...cur,
        {
          _id: p._id,
          name: p.name,
          price: p.price,
          image: p.image,
          category: p.category,
          stock: p.stock,
          qty: Math.min(qty, p.stock || 99),
        },
      ];
    });

  const setQty = (id, qty) =>
    setItems((cur) =>
      cur.map((i) => (i._id === id ? { ...i, qty: Math.max(1, Math.min(qty, i.stock || 99)) } : i))
    );
  const remove = (id) => setItems((cur) => cur.filter((i) => i._id !== id));
  const clear = () => setItems([]);

  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);

  return (
    <Ctx.Provider value={{ items, add, setQty, remove, clear, count, subtotal }}>
      {children}
    </Ctx.Provider>
  );
}

export const useCart = () => useContext(Ctx);
