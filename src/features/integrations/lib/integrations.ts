import {
  RiBankCardLine,
  RiTruckLine,
  RiCloudLine,
  RiNotification3Line,
  RiLineChartLine,
  RiShareForwardLine,
  RiSparkling2Line,
  RiLoginCircleLine,
  type RemixiconComponentType,
} from '@remixicon/react';

export interface IntegrationField {
  key: string;
  label: string;
  type: 'text' | 'password' | 'number' | 'select' | 'textarea';
  required: boolean;
  secret: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
}

export interface IntegrationItem {
  provider: string;
  category: string;
  displayName: string;
  description: string;
  supportsEnvironment: boolean;
  fields: IntegrationField[];
  /** Steps for getting the values, shown above the form. */
  help?: string[];
  environment: 'test' | 'live';
  isEnabled: boolean;
  status: 'CONNECTED' | 'DISCONNECTED' | 'ERROR' | 'NOT_CONFIGURED' | 'DISABLED';
  source: string;
  publicConfig: Record<string, any>;
  secretMasks: Record<string, string>;
  hasSecrets: Record<string, boolean>;
  lastCheckedAt: string | null;
  lastSuccessAt: string | null;
  lastError: string | null;
  updatedAt: string | null;
  auditLogs?: any[];
}

export const CATEGORY_ICONS: Record<string, RemixiconComponentType> = {
  SIGN_IN: RiLoginCircleLine,
  PAYMENT: RiBankCardLine,
  SHIPPING: RiTruckLine,
  CLOUD_STORAGE: RiCloudLine,
  NOTIFICATIONS: RiNotification3Line,
  ANALYTICS: RiLineChartLine,
  SOCIAL_MARKETING: RiShareForwardLine,
  AI_SERVICES: RiSparkling2Line,
};

export const STATUS_BADGE: Record<
  IntegrationItem['status'],
  { label: string; cls: string; dot: string }
> = {
  CONNECTED: {
    label: 'Connected',
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
  },
  DISCONNECTED: {
    label: 'Disconnected',
    cls: 'bg-amber-50 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
  },
  ERROR: {
    label: 'Error',
    cls: 'bg-rose-50 text-rose-700 border-rose-200',
    dot: 'bg-rose-500',
  },
  NOT_CONFIGURED: {
    label: 'Not Configured',
    cls: 'bg-slate-100 text-slate-600 border-slate-200',
    dot: 'bg-slate-400',
  },
  DISABLED: {
    label: 'Disabled',
    cls: 'bg-zinc-100 text-zinc-500 border-zinc-200',
    dot: 'bg-zinc-400',
  },
};
