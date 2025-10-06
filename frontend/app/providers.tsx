'use client';

import { type PropsWithChildren } from 'react';

import { GoogleOAuthProvider } from '@react-oauth/google';

import { AuthProvider } from '@/components/auth/AuthContext';

const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

export default function Providers({ children }: PropsWithChildren<unknown>) {
  return (
    <GoogleOAuthProvider clientId={clientId}>
      <AuthProvider>{children}</AuthProvider>
    </GoogleOAuthProvider>
  );
}
