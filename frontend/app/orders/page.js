'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { money } from '@/lib/format';

const BADGE = {
  Placed: 'bg-saffron/20 text-ink',
  Shipped: 'bg-lagoon-soft text-lagoon',
  Delivered: 'bg-lagoon text-white',
  Cancelled: 'bg-brick/15 text-brick',
};

export default function OrdersPage() {
  const { user, ready } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      sessionStorage.setItem('after-login', '/orders');
      router.replace('/login');
      return;
    }
    api('/orders/mine', { token: user.token })
      .then(setOrders)
      .catch((e) => setError(e.message));
  }, [ready, user, router]);

  if (error) return <p className="text-brick">{error}</p>;
  if (!orders) return <p className="text-mute">Loading...</p>;

  return (
    <div>
      <h1 className="font-display text-3xl font-bold">My orders</h1>
      {orders.length === 0 && (
        <div className="mt-4">
          <p className="text-mute">You have not ordered anything yet.</p>
          <Link href="/products" className="btn btn-primary mt-4">Start shopping</Link>
        </div>
      )}
      <div className="mt-6 space-y-4">
        {orders.map((o) => (
          <article key={o._id} className="rounded-lg border border-line bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-mute">
                {new Date(o.createdAt).toLocaleDateString('en-GB')} · #{o._id.slice(-6)}
              </p>
              <span className={`rounded-full px-3 py-1 text-sm font-medium ${BADGE[o.status]}`}>
                {o.status}
              </span>
            </div>
            <ul className="mt-3 space-y-1 text-sm">
              {o.items.map((i) => (
                <li key={i._id} className="flex justify-between">
                  <span>{i.name} x {i.qty}</span>
                  <span>{money(i.price * i.qty)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 border-t border-line pt-3 font-semibold">
              Total {money(o.totalPrice)} <span className="font-normal text-mute">(cash on delivery)</span>
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
