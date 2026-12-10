'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { CATEGORIES } from '@/lib/format';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const router = useRouter();

  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="font-display text-2xl font-bold text-lagoon">
          Aashir Store
        </Link>
        <nav className="hidden items-center gap-5 text-sm md:flex" aria-label="Categories">
          {CATEGORIES.map((c) => (
            <Link key={c} href={`/products?category=${c}`} className="hover:underline">
              {c}
            </Link>
          ))}
        </nav>
        <nav className="flex items-center gap-4 text-sm" aria-label="Account">
          <Link href="/products" className="hover:underline">Shop</Link>
          {user ? (
            <>
              <Link href="/orders" className="hover:underline">My orders</Link>
              {user.isAdmin && <Link href="/admin" className="hover:underline">Admin</Link>}
              <button
                className="hover:underline"
                onClick={() => {
                  logout();
                  router.push('/');
                }}
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:underline">Log in</Link>
              <Link href="/register" className="hover:underline">Sign up</Link>
            </>
          )}
          <Link href="/cart" className="btn btn-accent !px-4 !py-2">
            Cart ({count})
          </Link>
        </nav>
      </div>
    </header>
  );
}
