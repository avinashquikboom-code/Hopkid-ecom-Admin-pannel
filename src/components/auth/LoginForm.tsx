import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  RiArrowRightLine,
  RiErrorWarningLine,
  RiEyeLine,
  RiEyeOffLine,
  RiLoader4Line,
  RiLockPasswordLine,
  RiUser3Line,
} from '@remixicon/react';
import { useAdminAuth } from '../../context/AuthContext';
import { SESSION_EXPIRED_NOTICE_KEY } from '../../services/apiClient';
import { validateIdentifier, validatePassword } from '../../utils/authValidation';

const inputClass =
  'h-13 w-full rounded-xl border bg-white pl-11 text-sm font-medium text-ink placeholder:text-[#8A8A8A] transition-[border-color,box-shadow] focus:ring-4 focus:outline-none disabled:bg-surface';
const okClass = 'border-mint-strong focus:border-brand-dark focus:ring-brand/15';
const badClass = 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15';
const iconClass =
  'pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-ink-muted';

const FieldError: React.FC<{ id: string; message: string | null }> = ({ id, message }) =>
  message ? (
    <p id={id} className="mt-1.5 text-xs font-semibold text-[#B80F12]">
      {message}
    </p>
  ) : null;

export const LoginForm: React.FC<{ onForgotPassword: () => void }> = ({ onForgotPassword }) => {
  const { login } = useAdminAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      const notice = sessionStorage.getItem(SESSION_EXPIRED_NOTICE_KEY);
      if (notice) {
        setError(notice);
        sessionStorage.removeItem(SESSION_EXPIRED_NOTICE_KEY);
      }
    } catch {
      // ignore
    }
  }, []);

  const identifierError = submitted ? validateIdentifier(identifier) : null;
  const passwordError = submitted ? validatePassword(password) : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setError(null);
    if (validateIdentifier(identifier) || validatePassword(password)) return;

    setLoading(true);
    const res = await login(identifier, password);
    setLoading(false);
    if (!res.ok) {
      setError(res.error ?? 'Unable to sign in.');
      return;
    }
    navigate('/');
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-[#B80F12]"
        >
          <RiErrorWarningLine className="h-4.5 w-4.5 shrink-0" aria-hidden />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label htmlFor="identifier" className="mb-2 block text-sm font-bold text-ink">
          Mobile Number / Email
        </label>
        <div className="relative">
          <RiUser3Line className={iconClass} aria-hidden />
          <input
            id="identifier"
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            disabled={loading}
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="Enter mobile number or email"
            aria-invalid={Boolean(identifierError)}
            aria-describedby={identifierError ? 'identifier-error' : undefined}
            className={`${inputClass} pr-4 ${identifierError ? badClass : okClass}`}
          />
        </div>
        <FieldError id="identifier-error" message={identifierError} />
      </div>

      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-bold text-ink">
          Password
        </label>
        <div className="relative">
          <RiLockPasswordLine className={iconClass} aria-hidden />
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            disabled={loading}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            aria-invalid={Boolean(passwordError)}
            aria-describedby={passwordError ? 'password-error' : undefined}
            className={`${inputClass} pr-12 ${passwordError ? badClass : okClass}`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((p) => !p)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 text-ink-muted hover:bg-mint hover:text-brand-dark"
          >
            {showPassword ? (
              <RiEyeOffLine className="h-4.5 w-4.5" aria-hidden />
            ) : (
              <RiEyeLine className="h-4.5 w-4.5" aria-hidden />
            )}
          </button>
        </div>
        <FieldError id="password-error" message={passwordError} />
        <div className="mt-2 text-right">
          <button
            type="button"
            onClick={onForgotPassword}
            className="cursor-pointer text-sm font-bold text-brand-dark hover:underline"
          >
            Forgot Password?
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="group flex h-13 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand text-sm font-bold text-white shadow-md shadow-brand-dark/20 transition-all hover:-translate-y-0.5 hover:bg-brand-dark focus-visible:ring-4 focus-visible:ring-brand/40 focus-visible:outline-none active:translate-y-0 disabled:pointer-events-none disabled:opacity-60 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
      >
        {loading ? (
          <>
            <RiLoader4Line className="h-4.5 w-4.5 motion-safe:animate-spin" aria-hidden />
            Signing in...
          </>
        ) : (
          <>
            Login
            <RiArrowRightLine
              className="h-4.5 w-4.5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
              aria-hidden
            />
          </>
        )}
      </button>
    </form>
  );
};
