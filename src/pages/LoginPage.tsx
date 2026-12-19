import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { HopkidIcon } from '../components/common/HopkidIcon';
import { useAdminAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { isAuthenticated, login } = useAdminAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('ananya@hopkid.in');
  const [password, setPassword] = useState('hopkid123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await login(email, password);
    setLoading(false);
    if (!res.ok) {
      setError(res.error ?? 'Unable to sign in.');
      return;
    }
    navigate('/');
  };

  const inputClass =
    'h-13 w-full rounded-xl border border-[#D9D9D9] bg-white pl-11 text-[15px] font-semibold text-[#242424] placeholder:text-[#8A8A8A] transition-colors focus:border-[#057A70] focus:ring-4 focus:ring-[#3BA38B]/15 focus:outline-none';

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      {/* Sign-in */}
      <main className="flex flex-col px-6 py-8 sm:px-12">
        <div className="m-auto w-full max-w-sm">
          <img src="/hopkid-wordmark.png" alt="Hopkid" className="mx-auto h-auto w-56" />

          <h1 className="mt-10 text-center text-3xl font-extrabold tracking-tight text-[#242424]">
            Sign in to your store
          </h1>
          <p className="mt-2 text-center text-[15px] font-medium text-[#545454]">
            Manage products, orders and offers.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-6 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-[#B80F12]"
            >
              <HopkidIcon name="alert" className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-bold text-[#242424]">
                Email
              </label>
              <div className="relative">
                <HopkidIcon
                  name="mail"
                  className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#545454]"
                />
                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@hopkid.in"
                  className={`${inputClass} pr-4`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-bold text-[#242424]">
                Password
              </label>
              <div className="relative">
                <HopkidIcon
                  name="lock"
                  className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#545454]"
                />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className={`${inputClass} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 text-[#545454] hover:bg-[#EBF7F4] hover:text-[#057A70]"
                >
                  <HopkidIcon name={showPassword ? 'eyeOff' : 'eye'} className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex cursor-pointer items-center gap-2 font-semibold text-[#545454]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#057A70]"
                />
                Keep me signed in
              </label>
              <button
                type="button"
                onClick={() =>
                  setError('Password reset instructions can be requested from Super Admin.')
                }
                className="cursor-pointer font-bold text-[#057A70] hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="h-13 w-full cursor-pointer rounded-xl bg-[#057A70] text-[15px] font-extrabold text-white transition-colors hover:bg-[#04655D] focus-visible:ring-4 focus-visible:ring-[#3BA38B]/40 focus-visible:outline-none disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
        </div>
      </main>

      {/* Brand photo */}
      <aside className="relative hidden flex-col overflow-hidden bg-[#E5D6EE] lg:flex">
        <p className="relative z-10 px-12 pt-14 text-center text-4xl leading-tight font-extrabold text-balance text-[#3F2356] xl:text-5xl">
          Every moment is a celebration
        </p>
        <div className="relative min-h-0 flex-1">
          <img
            src="/images/welcome-kids.jpg"
            alt="Three smiling children in Hopkid clothes"
            className="absolute bottom-0 left-1/2 aspect-[1200/896] max-h-full w-full max-w-none -translate-x-1/2 object-cover object-bottom [mask-image:linear-gradient(to_bottom,transparent,black_18%)]"
          />
        </div>
      </aside>
    </div>
  );
};
