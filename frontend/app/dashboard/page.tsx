'use client';

import { useEffect } from 'react';

import { useRouter } from 'next/navigation';

import { useAuth } from '@/components/auth/AuthContext';

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading, logout } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/');
    }
  }, [loading, router, user]);

  if (loading) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--background)] px-6 text-center">
        <p className="text-base text-neutral-500">Loading your dashboard…</p>
      </main>
    );
  }

  if (!user) {
    return null;
  }

  const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ');

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-[var(--background)] px-6 py-10 text-center">
      <div className="space-y-2">
        <h1 className="text-4xl font-semibold tracking-tight text-[var(--foreground)]">
          Dashboard
        </h1>
        <p className="text-base text-neutral-500">
          Welcome back{fullName ? `, ${fullName}` : ''}!
        </p>
      </div>

      <section className="w-full max-w-md rounded-lg border border-neutral-200 bg-white p-6 text-left shadow-sm">
        <h2 className="text-lg font-semibold text-neutral-900">Account details</h2>
        <dl className="mt-4 space-y-3 text-sm text-neutral-700">
          <div>
            <dt className="text-xs uppercase tracking-wide text-neutral-500">Name</dt>
            <dd className="mt-1 text-base text-neutral-900">{fullName || 'Not provided'}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-neutral-500">Email</dt>
            <dd className="mt-1 break-all text-base text-neutral-900">{user.email}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-neutral-500">User ID</dt>
            <dd className="mt-1 text-base text-neutral-900">{user.id}</dd>
          </div>
        </dl>
      </section>

      <button
        type="button"
        onClick={() => {
          logout();
          router.push('/');
        }}
        className="rounded-md bg-neutral-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-neutral-700"
      >
        Sign out
      </button>
    </main>
  );
}
