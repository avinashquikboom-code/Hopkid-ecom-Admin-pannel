import React from 'react';

export type AuthView = 'login' | 'signup' | 'forgot';

const TABS: { view: AuthView; label: string }[] = [
  { view: 'login', label: 'Login' },
  { view: 'signup', label: 'Sign Up' },
];

export const AuthTabs: React.FC<{ active: AuthView; onChange: (view: AuthView) => void }> = ({
  active,
  onChange,
}) => (
  <div className="grid grid-cols-2 gap-1 rounded-2xl bg-mint p-1">
    {TABS.map(({ view, label }) => (
      <button
        key={view}
        type="button"
        aria-pressed={active === view}
        onClick={() => onChange(view)}
        className={`cursor-pointer rounded-xl py-2.5 text-sm font-bold transition-colors duration-200 focus-visible:ring-4 focus-visible:ring-brand/30 focus-visible:outline-none ${
          active === view ? 'bg-brand text-white shadow-sm' : 'text-ink hover:bg-white/70'
        }`}
      >
        {label}
      </button>
    ))}
  </div>
);
