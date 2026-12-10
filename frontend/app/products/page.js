'use client';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import ProductCard from '@/components/ProductCard';
import { CATEGORIES } from '@/lib/format';

function Shop() {
  const params = useSearchParams();
  const router = useRouter();
  const category = params.get('category') || '';
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('newest');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      const qs = new URLSearchParams();
      if (category) qs.set('category', category);
      if (q) qs.set('q', q);
      qs.set('sort', sort);
      setLoading(true);
      api('/products?' + qs.toString())
        .then((data) => {
          setProducts(data);
          setError('');
        })
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(timer);
  }, [category, q, sort]);

  const pill = (active) =>
    `rounded-full border px-4 py-1.5 text-sm ${
      active ? 'border-lagoon bg-lagoon text-white' : 'border-line bg-white hover:bg-lagoon-soft'
    }`;

  return (
    <>
      <h1 className="font-display text-3xl font-bold">{category || 'All products'}</h1>

      <div className="mt-5 flex flex-wrap gap-2">
        <button className={pill(!category)} onClick={() => router.push('/products')}>
          All
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            className={pill(category === c)}
            onClick={() => router.push(`/products?category=${c}`)}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <input
          className="input max-w-xs"
          placeholder="Search by name"
          aria-label="Search products"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select
          className="input max-w-[12rem]"
          aria-label="Sort products"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="newest">Newest first</option>
          <option value="price_asc">Price, low to high</option>
          <option value="price_desc">Price, high to low</option>
        </select>
      </div>

      {error && <p className="mt-6 text-brick">{error}</p>}
      {loading && <p className="mt-6 text-mute">Loading...</p>}
      {!loading && !error && products.length === 0 && (
        <p className="mt-6 text-mute">Nothing matches that search. Try a different word or category.</p>
      )}
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {products.map((p) => (
          <ProductCard key={p._id} product={p} />
        ))}
      </div>
    </>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<p className="text-mute">Loading...</p>}>
      <Shop />
    </Suspense>
  );
}
