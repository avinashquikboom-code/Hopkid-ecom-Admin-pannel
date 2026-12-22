import React from 'react';
import { Link } from 'react-router-dom';

export const NotFoundPage: React.FC = () => (
  <div className="rounded-2xl border border-line bg-white p-10 text-center shadow-sm">
    <h1 className="text-2xl font-extrabold text-ink">Page not found</h1>
    <p className="mt-2 text-sm text-ink-muted">This address doesn't match any admin page.</p>
    <Link
      to="/"
      className="mt-5 inline-flex rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-dark"
    >
      Go to dashboard
    </Link>
  </div>
);
