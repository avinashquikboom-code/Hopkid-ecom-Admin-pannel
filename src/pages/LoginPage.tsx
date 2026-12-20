import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { RiShieldCheckLine } from '@remixicon/react';
import { AccessHelp } from '../components/auth/AccessHelp';
import { AuthLayout } from '../components/auth/AuthLayout';
import { AuthTabs, type AuthView } from '../components/auth/AuthTabs';
import { LoginForm } from '../components/auth/LoginForm';
import { SocialLogin } from '../components/auth/SocialLogin';
import { useAdminAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { isAuthenticated } = useAdminAuth();
  const [view, setView] = useState<AuthView>('login');

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const backToLogin = () => setView('login');

  return (
    <AuthLayout>
      <header className="mb-6 text-center">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">
          Welcome Back <span aria-hidden>👋</span>
        </h1>
        <p className="mt-2 text-sm font-medium text-ink-muted">
          Login to your Hopkid Admin Panel
        </p>
      </header>

      <AuthTabs active={view} onChange={setView} />

      <div className="mt-6">
        {/* Kept mounted so typed values and server errors survive a tab switch */}
        <div hidden={view !== 'login'} className="motion-safe:animate-auth-in">
          <LoginForm onForgotPassword={() => setView('forgot')} />
          <SocialLogin />
        </div>
        {view !== 'login' && <AccessHelp type={view} onBack={backToLogin} />}
      </div>

      <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-xs font-medium text-ink-muted">
        <RiShieldCheckLine className="h-4 w-4 shrink-0 text-brand-dark" aria-hidden />
        Secure login with encrypted authentication
      </p>
    </AuthLayout>
  );
};
