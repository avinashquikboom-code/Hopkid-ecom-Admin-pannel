export interface AuditLogRow {
  id: string;
  actorUserId?: string | null;
  actorNameSnapshot?: string | null;
  actorEmailSnapshot?: string | null;
  actorRoleSnapshot?: string | null;
  action: string;
  module: string;
  entityType?: string | null;
  entityId?: string | null;
  description?: string | null;
  beforeData?: Record<string, any> | null;
  afterData?: Record<string, any> | null;
  metadata?: Record<string, any>;
  ipAddress?: string | null;
  userAgent?: string | null;
  requestMethod?: string | null;
  apiRoute?: string | null;
  requestId?: string | null;
  status: 'SUCCESS' | 'FAILURE';
  errorCode?: string | null;
  createdAt: string;
}
