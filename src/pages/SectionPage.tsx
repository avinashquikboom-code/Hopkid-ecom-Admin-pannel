import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HopkidIcon } from '../components/common/HopkidIcon';

interface SectionPageProps {
  title: string;
  description: string;
}

export const SectionPage: React.FC<SectionPageProps> = ({ title, description }) => {
  const navigate = useNavigate();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-6 shadow-sm">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 text-xs font-bold text-brand">
            <HopkidIcon name="sparkles" className="h-3.5 w-3.5" />
            Hopkid Admin Module
          </div>
          <h1 className="mt-2.5 text-2xl font-extrabold text-ink sm:text-3xl">{title}</h1>
          <p className="mt-1 text-sm text-ink-muted">{description}</p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-brand-dark"
        >
          <HopkidIcon name="arrowLeft" className="h-4 w-4" />
          Back to Dashboard
        </button>
      </div>

      <div className="rounded-2xl border border-dashed border-mint-strong bg-mint/40 p-10 text-center">
        <p className="text-sm font-semibold text-ink">
          {title} workspace is ready for backend API wiring.
        </p>
        <p className="mt-1 text-xs text-ink-muted">
          Navigation and routing are active. Use the sidebar or Quick Actions to
          switch between modules.
        </p>
      </div>
    </div>
  );
};
