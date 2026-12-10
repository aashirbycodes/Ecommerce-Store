'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import ProductCard from '@/components/ProductCard';
import { CATEGORIES, CATEGORY_STYLE } from '@/lib/format';

export default function Home() {
  const [featured, setFeatured] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/products?featured=true')
      .then(setFeatured)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <>
      <section className="grid gap-8 md:grid-cols-2 md:items-center">
        <div>
          <h1 className="font-display text-4xl font-bold leading-tight text-lagoon md:text-5xl">
            A jacket, the shoes to match, a watch and a scent. One cart.
          </h1>
          <p className="mt-4 max-w-md text-mute">
            Order what you like and pay in cash when it reaches your door. Delivery is free on
            orders above Rs 10,000.
          </p>
          <Link href="/products" className="btn btn-primary mt-6">
            Shop all products
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {CATEGORIES.map((c) => (
            <Link
              key={c}
              href={`/products?category=${c}`}
              className="relative flex aspect-square flex-col justify-between overflow-hidden rounded-lg p-4 text-white transition-transform hover:-translate-y-0.5"
              style={{ background: CATEGORY_STYLE[c].bg }}
            >
              <img
                src={CATEGORY_STYLE[c].image}
                alt=""
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 hover:scale-105"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/10" />
              <span className="relative z-10 font-display text-xl font-semibold">{c}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <div className="mb-5 flex items-end justify-between">
          <h2 className="font-display text-2xl font-bold">Picked for you</h2>
          <Link href="/products" className="text-sm font-medium text-lagoon underline">
            See everything
          </Link>
        </div>
        {error && (
          <p className="rounded-md bg-white p-4 text-brick">
            Could not load products: {error}. Check that the backend is running.
          </p>
        )}
        {!featured && !error && <p className="text-mute">Loading products...</p>}
        {featured && featured.length === 0 && (
          <p className="text-mute">No featured products yet. Run the seed script or add some from the admin page.</p>
        )}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {featured && featured.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      </section>
    </>
  );
}
