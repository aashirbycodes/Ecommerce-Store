'use client';
import Link from 'next/link';
import ProductImage from './ProductImage';
import { useCart } from '@/context/CartContext';
import { money } from '@/lib/format';

export default function ProductCard({ product }) {
  const { add } = useCart();
  const out = product.stock <= 0;

  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-line bg-white">
      <Link href={`/products/${product._id}`} className="block aspect-square overflow-hidden">
        <ProductImage product={product} />
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-sm text-mute">
          {product.category}
          {product.brand ? `, ${product.brand}` : ''}
        </p>
        <Link href={`/products/${product._id}`} className="font-display text-lg font-semibold leading-snug hover:underline">
          {product.name}
        </Link>
        <p className="mt-1 font-semibold">{money(product.price)}</p>
        {!out && product.stock <= 5 && (
          <p className="text-sm text-brick">Only {product.stock} left</p>
        )}
        <button
          className="btn btn-primary mt-3"
          disabled={out}
          onClick={() => add(product, 1)}
        >
          {out ? 'Sold out' : 'Add to cart'}
        </button>
      </div>
    </div>
  );
}
