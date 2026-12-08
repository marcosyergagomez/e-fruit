/**
 * Demo login (CUSTOMER / ADMIN). Callers: nav Acceder, admin gate redirect.
 * User: "Pues mejora los puntos en los que este corto. Implementa para que parezca que lo ha hecho un fullstack senior experto en ecommerce"
 */
'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, Suspense, useState } from 'react';
import { api } from '@/lib/api';

function LoginForm() {
  const router = useRouter();
  const search = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaving(true);
    const form = new FormData(event.currentTarget);
    try {
      const result = await api.login(
        String(form.get('email') ?? ''),
        String(form.get('password') ?? ''),
      );
      const next = search.get('next');
      const safeNext =
        next && next.startsWith('/') && !next.startsWith('//') ? next : null;
      if (result.user.role === 'ADMIN') {
        router.push(safeNext?.startsWith('/admin') ? safeNext : '/admin/orders');
      } else {
        router.push(safeNext ?? '/catalog');
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo iniciar sesión');
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12">
      <Link href="/" className="text-sm text-[color:var(--accent)] hover:underline">
        ← Inicio
      </Link>
      <h1 className="mt-6 font-[family-name:var(--font-display)] text-4xl tracking-tight">
        Acceder
      </h1>
      <p className="mt-2 text-sm text-[color:var(--muted)]">
        Demo: <code>admin@e-fruit.demo</code> / <code>admin123</code> o{' '}
        <code>cliente@e-fruit.demo</code> / <code>cliente123</code>
      </p>
      <form onSubmit={onSubmit} className="mt-8 grid gap-4">
        <label className="grid gap-1 text-sm">
          <span>Email</span>
          <input
            name="email"
            type="email"
            required
            autoComplete="username"
            className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>Contraseña</span>
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="border border-[color:var(--muted)]/30 bg-white/70 px-3 py-2"
          />
        </label>
        {error ? (
          <p className="text-sm text-red-800" role="alert">
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={saving}
          className="bg-[color:var(--accent)] px-4 py-2.5 text-sm text-white disabled:opacity-60"
        >
          {saving ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="p-12 text-sm text-[color:var(--muted)]">Cargando…</main>}>
      <LoginForm />
    </Suspense>
  );
}
