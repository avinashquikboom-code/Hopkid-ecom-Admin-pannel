import React from 'react';
import { RiArrowLeftLine, RiLockPasswordLine, RiUserAddLine } from '@remixicon/react';

const CONTENT = {
  signup: {
    icon: RiUserAddLine,
    title: 'Accounts are invite-only',
    body: 'Admin accounts are created by a Super Admin. Ask them to add you under Users & Roles, then log in with the details they share.',
  },
  forgot: {
    icon: RiLockPasswordLine,
    title: 'Reset your password',
    body: 'Password reset instructions can be requested from your Super Admin.',
  },
};

export const AccessHelp: React.FC<{ type: keyof typeof CONTENT; onBack: () => void }> = ({
  type,
  onBack,
}) => {
  const { icon: Icon, title, body } = CONTENT[type];
  return (
    <div className="py-4 text-center motion-safe:animate-auth-in">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-mint text-brand-dark">
        <Icon className="h-7 w-7" aria-hidden />
      </span>
      <h2 className="mt-4 text-xl font-bold text-ink">{title}</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-muted">{body}</p>
      <button
        type="button"
        onClick={onBack}
        className="mt-6 inline-flex cursor-pointer items-center gap-2 text-sm font-bold text-brand-dark hover:underline"
      >
        <RiArrowLeftLine className="h-4 w-4" aria-hidden />
        Back to Login
      </button>
    </div>
  );
};
