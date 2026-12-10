'use client';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import ProductImage from '@/components/ProductImage';
import { money, FREE_SHIPPING_ABOVE, SHIPPING_FEE } from '@/lib/format';

export default function CartPage() {
  const { items, setQty, remove, subtotal } = useCart();
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;

  if (items.length === 0) {
    return (
      <div>
        <h1 className="font-display text-3xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-mute">Add something you like and it will show up here.</p>
        <Link href="/products" className="btn btn-primary mt-5">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Your cart</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <ul className="divide-y divide-line rounded-lg border border-line bg-white">
          {items.map((i) => (
            <li key={i._id} className="flex gap-4 p-4">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-md">
                <ProductImage product={i} />
              </div>
              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <Link href={`/products/${i._id}`} className="font-semibold hover:underline">
                    {i.name}
                  </Link>
                  <p className="text-sm text-mute">{money(i.price)} each</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    className="btn btn-ghost !px-3 !py-1"
                    aria-label={`Decrease quantity of ${i.name}`}
                    onClick={() => setQty(i._id, i.qty - 1)}
                  >
                    -
                  </button>
                  <span className="w-6 text-center">{i.qty}</span>
                  <button
                    className="btn btn-ghost !px-3 !py-1"
                    aria-label={`Increase quantity of ${i.name}`}
                    onClick={() => setQty(i._id, i.qty + 1)}
                  >
                    +
                  </button>
                  <button className="ml-3 text-sm text-brick underline" onClick={() => remove(i._id)}>
                    Remove
                  </button>
                </div>
              </div>
              <p className="font-semibold">{money(i.price * i.qty)}</p>
            </li>
          ))}
        </ul>

        <aside className="h-fit rounded-lg border border-line bg-white p-5">
          <h2 className="font-display text-xl font-semibold">Order summary</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt>Items</dt>
              <dd>{money(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Delivery</dt>
              <dd>{shipping === 0 ? 'Free' : money(shipping)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
              <dt>Total</dt>
              <dd>{money(subtotal + shipping)}</dd>
            </div>
          </dl>
          <Link href="/checkout" className="btn btn-primary mt-5 w-full">
            Go to checkout
          </Link>
          <p className="mt-3 text-sm text-mute">You pay in cash when the order arrives.</p>
        </aside>
      </div>
    </div>
  );
}
