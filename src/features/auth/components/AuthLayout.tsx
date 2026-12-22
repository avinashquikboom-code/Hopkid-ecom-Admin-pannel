import React from 'react';
import { AuthBranding, AuthLogo } from './AuthBranding';

export const AuthLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="relative min-h-screen overflow-hidden bg-mint">
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-mint-strong motion-safe:animate-auth-drift" />
      <div className="absolute -right-20 -bottom-28 h-80 w-80 rounded-full bg-mint-strong/70 motion-safe:animate-auth-drift [animation-delay:-6s]" />
    </div>

    <div className="relative mx-auto grid min-h-screen max-w-[1440px] motion-safe:animate-auth-in md:grid-cols-2">
      <AuthBranding />
      <main className="flex min-w-0 flex-col items-center justify-center px-4 py-8 sm:px-6 lg:p-10">
        <AuthLogo className="mb-6 md:hidden" />
        <div className="w-full max-w-[600px] rounded-3xl border border-mint-strong bg-white p-5 shadow-xl shadow-brand-dark/10 motion-safe:animate-auth-in sm:p-8 lg:p-10 [animation-delay:120ms]">
          {children}
        </div>
      </main>
    </div>
  </div>
);
