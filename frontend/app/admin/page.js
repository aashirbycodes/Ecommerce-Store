'use client';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { CATEGORIES, money } from '@/lib/format';

const EMPTY = {
  name: '', brand: '', category: 'Jackets', price: '', stock: '', image: '', description: '', featured: false,
};
const STATUSES = ['Placed', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminPage() {
  const { user, ready } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    try {
      setProducts(await api('/products'));
      setOrders(await api('/orders', { token: user.token }));
    } catch (e) {
      setError(e.message);
    }
  }, [user]);

  useEffect(() => {
    if (!ready) return;
    if (!user || !user.isAdmin) {
      router.replace('/login');
      return;
    }
    load();
  }, [ready, user, router, load]);

  if (!ready || !user || !user.isAdmin) return <p className="text-mute">Loading...</p>;

  const set = (k) => (e) =>
    setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  async function save(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      const body = { ...form, price: Number(form.price), stock: Number(form.stock) };
      if (editingId) await api(`/products/${editingId}`, { method: 'PUT', token: user.token, body });
      else await api('/products', { method: 'POST', token: user.token, body });
      setNotice(editingId ? 'Product updated.' : 'Product added.');
      setForm(EMPTY);
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(p) {
    if (!confirm(`Delete "${p.name}"?`)) return;
    try {
      await api(`/products/${p._id}`, { method: 'DELETE', token: user.token });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function setStatus(id, status) {
    try {
      await api(`/orders/${id}/status`, { method: 'PUT', token: user.token, body: { status } });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  const tabBtn = (name, label) => (
    <button
      onClick={() => setTab(name)}
      className={`rounded-full border px-4 py-1.5 text-sm ${
        tab === name ? 'border-lagoon bg-lagoon text-white' : 'border-line bg-white'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Admin</h1>
      <div className="mt-4 flex gap-2">
        {tabBtn('products', `Products (${products.length})`)}
        {tabBtn('orders', `Orders (${orders.length})`)}
      </div>
      {error && <p className="mt-4 text-brick" role="alert">{error}</p>}
      {notice && <p className="mt-4 text-lagoon">{notice}</p>}

      {tab === 'products' && (
        <div className="mt-6 grid gap-8 lg:grid-cols-[22rem_1fr]">
          <form onSubmit={save} className="h-fit space-y-3 rounded-lg border border-line bg-white p-5">
            <h2 className="font-display text-xl font-semibold">
              {editingId ? 'Edit product' : 'Add a product'}
            </h2>
            <div>
              <label className="label" htmlFor="p-name">Name</label>
              <input id="p-name" className="input" required value={form.name} onChange={set('name')} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label" htmlFor="p-cat">Category</label>
                <select id="p-cat" className="input" value={form.category} onChange={set('category')}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="p-brand">Brand</label>
                <input id="p-brand" className="input" value={form.brand} onChange={set('brand')} />
              </div>
              <div>
                <label className="label" htmlFor="p-price">Price (Rs)</label>
                <input id="p-price" type="number" min="0" className="input" required value={form.price} onChange={set('price')} />
              </div>
              <div>
                <label className="label" htmlFor="p-stock">Stock</label>
                <input id="p-stock" type="number" min="0" className="input" required value={form.stock} onChange={set('stock')} />
              </div>
            </div>
            <div>
              <label className="label" htmlFor="p-img">Image URL (optional)</label>
              <input id="p-img" className="input" value={form.image} onChange={set('image')} />
            </div>
            <div>
              <label className="label" htmlFor="p-desc">Description</label>
              <textarea id="p-desc" rows={3} className="input" value={form.description} onChange={set('description')} />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.featured} onChange={set('featured')} />
              Show on the home page
            </label>
            <div className="flex gap-2">
              <button className="btn btn-primary">{editingId ? 'Save changes' : 'Add product'}</button>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => { setEditingId(null); setForm(EMPTY); }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="overflow-x-auto rounded-lg border border-line bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-lagoon-soft">
                <tr>
                  <th className="p-3">Name</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Stock</th>
                  <th className="p-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id} className="border-b border-line last:border-0">
                    <td className="p-3 font-medium">{p.name}</td>
                    <td className="p-3">{p.category}</td>
                    <td className="p-3">{money(p.price)}</td>
                    <td className="p-3">{p.stock}</td>
                    <td className="space-x-3 p-3 text-right">
                      <button
                        className="text-lagoon underline"
                        onClick={() => {
                          setEditingId(p._id);
                          setForm({
                            name: p.name, brand: p.brand || '', category: p.category,
                            price: p.price, stock: p.stock, image: p.image || '',
                            description: p.description || '', featured: !!p.featured,
                          });
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      >
                        Edit
                      </button>
                      <button className="text-brick underline" onClick={() => remove(p)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="mt-6 space-y-4">
          {orders.length === 0 && <p className="text-mute">No orders yet.</p>}
          {orders.map((o) => (
            <article key={o._id} className="rounded-lg border border-line bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="text-sm">
                  <p className="font-semibold">
                    #{o._id.slice(-6)} · {o.user ? o.user.name : 'Deleted user'}
                  </p>
                  <p className="text-mute">
                    {o.shippingAddress.fullName}, {o.shippingAddress.phone}
                  </p>
                  <p className="text-mute">
                    {o.shippingAddress.address}, {o.shippingAddress.city}
                  </p>
                </div>
                <select
                  className="input !w-auto"
                  aria-label="Order status"
                  value={o.status}
                  onChange={(e) => setStatus(o._id, e.target.value)}
                >
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <ul className="mt-3 space-y-1 text-sm">
                {o.items.map((i) => (
                  <li key={i._id} className="flex justify-between">
                    <span>{i.name} x {i.qty}</span>
                    <span>{money(i.price * i.qty)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 border-t border-line pt-3 font-semibold">Total {money(o.totalPrice)}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
