'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldIcon } from '@/components/icons';
import { API_URL } from '@/lib/api';

const inputClass =
  'h-10 rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm text-zinc-50 outline-none focus:border-zinc-500';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        setError('Wrong email or password');
        return;
      }
      const data = await res.json();
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      router.push('/overview');
    } catch {
      setError('Cannot reach the backend. Is it running on port 4000?');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-950 px-5 py-10 text-zinc-50 [color-scheme:dark]">
      <div className="flex w-full max-w-[400px] flex-col gap-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-50 text-zinc-950">
            <ShieldIcon size={22} />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Sign in to IncidentHandler</h1>
          <p className="text-sm text-zinc-400">SOC alert triage and incident response</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 rounded-xl border border-zinc-800 bg-[#0f0f12] p-6"
        >
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-[13px] font-medium">Email</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-[13px] font-medium">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
          </div>

          {error && <p className="text-sm text-red-300">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="flex h-11 items-center justify-center rounded-lg bg-zinc-50 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 disabled:opacity-60"
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
          <div className="text-center text-xs text-zinc-400">Secured with JWT · roles: Admin, Analyst, Viewer</div>
        </form>
      </div>
    </main>
  );
}
