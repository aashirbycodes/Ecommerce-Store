'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { useCart } from '@/context/CartContext';
import ProductImage from '@/components/ProductImage';
import { money } from '@/lib/format';

export default function ProductDetail() {
  const { id } = useParams();
  const { add } = useCart();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    api(`/products/${id}`)
      .then(setProduct)
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p className="text-brick">{error}</p>;
  if (!product) return <p className="text-mute">Loading...</p>;

  const out = product.stock <= 0;

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="aspect-square overflow-hidden rounded-lg border border-line">
        <ProductImage product={product} />
      </div>
      <div>
        <p className="text-sm text-mute">
          <Link href={`/products?category=${product.category}`} className="underline">
            {product.category}
          </Link>
          {product.brand ? `, ${product.brand}` : ''}
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold">{product.name}</h1>
        <p className="mt-3 text-2xl font-semibold">{money(product.price)}</p>
        <p className="mt-4 max-w-prose text-mute">{product.description}</p>
        <p className={`mt-4 text-sm ${out ? 'text-brick' : 'text-mute'}`}>
          {out ? 'Sold out' : `${product.stock} in stock`}
        </p>

        {!out && (
          <div className="mt-5 flex items-center gap-3">
            <label htmlFor="qty" className="text-sm font-medium">Quantity</label>
            <input
              id="qty"
              type="number"
              min="1"
              max={product.stock}
              value={qty}
              onChange={(e) =>
                setQty(Math.max(1, Math.min(Number(e.target.value) || 1, product.stock)))
              }
              className="input !w-20"
            />
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            className="btn btn-primary"
            disabled={out}
            onClick={() => {
              add(product, qty);
              setAdded(true);
            }}
          >
            Add to cart
          </button>
          {added && (
            <Link href="/cart" className="btn btn-ghost">
              Go to cart
            </Link>
          )}
        </div>
        {added && <p className="mt-3 text-sm text-lagoon">Added to your cart.</p>}
      </div>
    </div>
  );
}
