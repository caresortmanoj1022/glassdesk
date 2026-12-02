import { Controller, Get, Query } from '@nestjs/common';
import { auditQuerySchema, type AuditLogDto, type AuditQuery, type Paginated } from '@glassdesk/shared';
import { RequirePermission } from '../common/decorators';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { PrismaService } from '../prisma/prisma.service';

@Controller('audit-logs')
export class AuditController {
  constructor(private readonly prisma: PrismaService) {}

  @RequirePermission('audit.read')
  @Get()
  async list(@Query(new ZodValidationPipe(auditQuerySchema)) q: AuditQuery): Promise<Paginated<AuditLogDto>> {
    const rows = await this.prisma.db.auditLog.findMany({
      where: {
        entityType: q.entityType,
        entityId: q.entityId,
        locationId: q.locationId,
        occurredAt: { gte: q.from, lte: q.to },
        ...(q.cursor ? { id: { lt: BigInt(q.cursor) } } : {}),
      },
      orderBy: { id: 'desc' },
      take: q.limit + 1,
    });
    const page = rows.slice(0, q.limit);
    const userIds = [...new Set(page.flatMap((r) => [r.userId, r.actingUserId]).filter((v): v is string => !!v))];
    // System client: display names only, for people who acted in entries the caller can already see.
    const users = await this.prisma.system.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, name: true },
    });
    const names = new Map(users.map((u) => [u.id, u.name]));
    return {
      items: page.map((r) => ({
        id: r.id.toString(),
        occurredAt: r.occurredAt.toISOString(),
        userId: r.userId,
        userName: r.userId ? (names.get(r.userId) ?? null) : null,
        actingUserId: r.actingUserId,
        actingUserName: r.actingUserId ? (names.get(r.actingUserId) ?? null) : null,
        locationId: r.locationId,
        entityType: r.entityType,
        entityId: r.entityId,
        action: r.action,
        before: r.before,
        after: r.after,
      })),
      nextCursor: rows.length > q.limit ? page[page.length - 1]!.id.toString() : null,
    };
  }
}
