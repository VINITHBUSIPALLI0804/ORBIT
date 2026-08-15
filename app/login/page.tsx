'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import OrbitShell from '@/components/orbit/OrbitShell';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Login failed');
        return;
      }

      router.push('/command');
      router.refresh();
    } catch {
      setError('Connection failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <OrbitShell title="Login" atmosphere={false}>
      <div className="mx-auto max-w-md space-y-8 orbit-ocean-glow rounded-lg p-6">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold text-orbit-ink">Sign in</h1>
          <p className="text-sm text-orbit-ink-dim">
            Access the ORBIT decision platform.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-4 border border-orbit-border bg-orbit-panel p-6">
          {error && (
            <div className="border border-orbit-red/40 bg-orbit-red/10 px-4 py-3 text-sm text-orbit-red">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="email" className="text-xs text-orbit-ink-dim">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border border-orbit-border bg-orbit-bg px-3 py-2.5 text-sm text-orbit-ink placeholder:text-orbit-ink-faint focus:border-orbit-amber focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="text-xs text-orbit-ink-dim">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              className="w-full border border-orbit-border bg-orbit-bg px-3 py-2.5 text-sm text-orbit-ink placeholder:text-orbit-ink-faint focus:border-orbit-amber focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full border border-orbit-amber bg-orbit-amber px-4 py-2.5 text-sm font-semibold text-[var(--orbit-bg)] hover:bg-orbit-amber/90 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="text-center text-xs text-orbit-ink-faint">
          No account?{' '}
          <Link href="/register" className="text-orbit-amber hover:underline">
            Register
          </Link>
        </p>
      </div>
    </OrbitShell>
  );
}
