'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { money, FREE_SHIPPING_ABOVE, SHIPPING_FEE } from '@/lib/format';

export default function CheckoutPage() {
  const { user, ready } = useAuth();
  const { items, subtotal, clear } = useCart();
  const router = useRouter();
  const [form, setForm] = useState({ fullName: '', phone: '', address: '', city: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState(null);

  useEffect(() => {
    if (ready && !user) {
      sessionStorage.setItem('after-login', '/checkout');
      router.replace('/login');
    }
    if (user) setForm((f) => (f.fullName ? f : { ...f, fullName: user.name }));
  }, [ready, user, router]);

  const shipping = subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const order = await api('/orders', {
        method: 'POST',
        token: user.token,
        body: {
          items: items.map((i) => ({ _id: i._id, qty: i.qty })),
          shippingAddress: form,
        },
      });
      clear();
      setPlaced(order);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (placed) {
    return (
      <div>
        <h1 className="font-display text-3xl font-bold text-lagoon">Order placed</h1>
        <p className="mt-2">
          Thank you, {placed.shippingAddress.fullName}. Please keep {money(placed.totalPrice)} ready
          in cash for the delivery.
        </p>
        <p className="mt-1 text-sm text-mute">Order number: {placed._id}</p>
        <Link href="/orders" className="btn btn-primary mt-5">
          View my orders
        </Link>
      </div>
    );
  }

  if (!ready || !user) return <p className="text-mute">Loading...</p>;

  if (items.length === 0) {
    return (
      <div>
        <h1 className="font-display text-3xl font-bold">Nothing to check out</h1>
        <Link href="/products" className="btn btn-primary mt-5">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Checkout</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <form onSubmit={submit} className="space-y-4 rounded-lg border border-line bg-white p-5">
          <h2 className="font-display text-xl font-semibold">Where should we deliver?</h2>
          <div>
            <label className="label" htmlFor="fullName">Full name</label>
            <input id="fullName" className="input" required value={form.fullName} onChange={set('fullName')} />
          </div>
          <div>
            <label className="label" htmlFor="phone">Phone number</label>
            <input id="phone" className="input" required value={form.phone} onChange={set('phone')} />
          </div>
          <div>
            <label className="label" htmlFor="address">Street address</label>
            <input id="address" className="input" required value={form.address} onChange={set('address')} />
          </div>
          <div>
            <label className="label" htmlFor="city">City</label>
            <input id="city" className="input" required value={form.city} onChange={set('city')} />
          </div>
          {error && <p className="text-sm text-brick" role="alert">{error}</p>}
          <button className="btn btn-primary w-full" disabled={busy}>
            {busy ? 'Placing order...' : 'Place order, pay on delivery'}
          </button>
        </form>

        <aside className="h-fit rounded-lg border border-line bg-white p-5 text-sm">
          <h2 className="font-display text-xl font-semibold">Your items</h2>
          <ul className="mt-3 space-y-2">
            {items.map((i) => (
              <li key={i._id} className="flex justify-between gap-3">
                <span>{i.name} x {i.qty}</span>
                <span>{money(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex justify-between border-t border-line pt-3">
            <span>Delivery</span>
            <span>{shipping === 0 ? 'Free' : money(shipping)}</span>
          </div>
          <div className="mt-2 flex justify-between text-base font-semibold">
            <span>Total</span>
            <span>{money(subtotal + shipping)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
