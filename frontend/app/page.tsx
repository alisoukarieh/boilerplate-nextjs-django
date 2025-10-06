'use client';

import { useEffect, useState } from 'react';

import { GoogleLogin, type CredentialResponse } from '@react-oauth/google';
import { useRouter } from 'next/navigation';

import { useAuth } from '@/components/auth/AuthContext';

export default function Home() {
  const router = useRouter();
  const { user, loading, login } = useAuth();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace('/dashboard');
    }
  }, [loading, router, user]);

  const handleSuccess = async (response: CredentialResponse) => {
    if (!response.credential) {
      setErrorMessage('Google did not return a valid credential.');
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    try {
      await login(response.credential);
      router.push('/dashboard');
    } catch {
      setErrorMessage('Unable to sign in with Google. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleError = () => {
    setErrorMessage('Google sign-in was unsuccessful. Please try again.');
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-[var(--background)] px-6 text-center">
      <div className="space-y-3">
        <h1 className="text-4xl font-semibold tracking-tight text-[var(--foreground)]">
          Welcome to TimeView
        </h1>
        <p className="text-base text-neutral-500">
          Sign in with your Google account to access your personalised dashboard.
        </p>
      </div>

      <div className="flex flex-col items-center gap-4">
        <GoogleLogin onSuccess={handleSuccess} onError={handleError} />
        {submitting && (
          <p className="text-sm text-neutral-500">Signing you in…</p>
        )}
        {errorMessage && (
          <p className="text-sm text-red-600" role="alert">
            {errorMessage}
          </p>
        )}
      </div>
    </main>
  );
}
