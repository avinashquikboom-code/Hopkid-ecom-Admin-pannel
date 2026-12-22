import React, { useState } from 'react';
import { RiTruckLine } from '@remixicon/react';

interface PickupSchedulerProps {
  disabled: boolean;
  onSchedule: (pickupScheduledAt: string) => void;
}

export const PickupScheduler: React.FC<PickupSchedulerProps> = ({ disabled, onSchedule }) => {
  const [pickupAt, setPickupAt] = useState('');

  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        type="datetime-local"
        aria-label="Pickup date and time"
        value={pickupAt}
        onChange={(e) => setPickupAt(e.target.value)}
        className="rounded-lg border border-line bg-white px-2 py-1"
      />
      <button
        type="button"
        disabled={disabled || !pickupAt}
        onClick={() => onSchedule(new Date(pickupAt).toISOString())}
        className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        <RiTruckLine className="h-3.5 w-3.5" />
        Schedule Pickup
      </button>
    </div>
  );
};
