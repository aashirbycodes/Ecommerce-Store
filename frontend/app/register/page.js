'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await register(form.name, form.email, form.password);
      const next = sessionStorage.getItem('after-login');
      sessionStorage.removeItem('after-login');
      router.push(next || '/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="font-display text-3xl font-bold">Create your account</h1>
      <form onSubmit={submit} className="mt-6 space-y-4 rounded-lg border border-line bg-white p-5">
        <div>
          <label className="label" htmlFor="name">Name</label>
          <input id="name" className="input" required value={form.name} onChange={set('name')} />
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" className="input" required value={form.email} onChange={set('email')} />
        </div>
        <div>
          <label className="label" htmlFor="password">Password (6+ characters)</label>
          <input id="password" type="password" minLength={6} className="input" required value={form.password} onChange={set('password')} />
        </div>
        {error && <p className="text-sm text-brick" role="alert">{error}</p>}
        <button className="btn btn-primary w-full" disabled={busy}>
          {busy ? 'Creating account...' : 'Sign up'}
        </button>
      </form>
      <p className="mt-4 text-sm text-mute">
        Already have an account? <Link href="/login" className="text-lagoon underline">Log in</Link>
      </p>
    </div>
  );
}
