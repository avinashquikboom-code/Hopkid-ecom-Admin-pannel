import { apiRequest } from '@/shared/api/client';
import type { ApiEnvelope } from '@/shared/api/types';

export const authApi = {
  login: (identifier: string, password: string) =>
    apiRequest<
      ApiEnvelope<{
        accessToken: string;
        refreshToken: string;
        user: {
          id: string;
          email: string;
          fullName: string;
          role: string;
          permissions?: string[];
        };
      }>
    >('/auth/admin/login', {
      method: 'POST',
      anonymous: true,
      body: JSON.stringify({ identifier, password, deviceName: 'Hopkid Ecom Admin Web' }),
    }),

  getMyPermissions: () =>
    apiRequest<ApiEnvelope<{ role: string; permissions: string[] }>>(
      '/admin/ecommerce/me/permissions',
    ),
};
