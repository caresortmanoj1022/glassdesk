import { z } from 'zod';
import { uuid } from './common';

export const auditQuerySchema = z.object({
  entityType: z.string().max(50).optional(),
  entityId: z.string().max(100).optional(),
  locationId: uuid.optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  /** Audit log id to continue after (descending). */
  cursor: z
    .string()
    .regex(/^\d+$/)
    .optional(),
});
export type AuditQuery = z.infer<typeof auditQuerySchema>;

export interface AuditLogDto {
  id: string;
  occurredAt: string;
  userId: string | null;
  userName: string | null;
  actingUserId: string | null;
  actingUserName: string | null;
  locationId: string | null;
  entityType: string;
  entityId: string;
  action: string;
  before: unknown;
  after: unknown;
}
