import { Controller, Get, Query, Res } from '@nestjs/common';
import {
  auditQuerySchema,
  deletedRecordsQuerySchema,
  type AuditLogDto,
  type AuditPersonDto,
  type AuditQuery,
  type DeletedRecordDto,
  type DeletedRecordsQuery,
  type Paginated,
} from '@glassdesk/shared';
import type { Response } from 'express';
import { RequirePermission } from '../common/decorators';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { AuditLogService } from './audit-log.service';
import { DeletedRecordsService } from './deleted-records.service';

@Controller('audit-logs')
export class AuditController {
  constructor(private readonly log: AuditLogService) {}

  @RequirePermission('audit.read')
  @Get()
  list(@Query(new ZodValidationPipe(auditQuerySchema)) q: AuditQuery): Promise<Paginated<AuditLogDto>> {
    return this.log.list(q);
  }

  @RequirePermission('audit.read')
  @Get('people')
  people(): Promise<AuditPersonDto[]> {
    return this.log.people();
  }

  /** The same filters as the list, as a spreadsheet (newest first, up to AUDIT_EXPORT_LIMIT rows). */
  @RequirePermission('audit.read')
  @Get('export.csv')
  async export(@Query(new ZodValidationPipe(auditQuerySchema)) q: AuditQuery, @Res({ passthrough: true }) res: Response): Promise<string> {
    const name = await this.log.fileName(q);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${name}"`);
    res.setHeader('Cache-Control', 'no-store');
    return this.log.csv(q);
  }
}

/** Soft-deleted records in one list, for the Deleted items screen. Each restores through its own endpoint. */
@Controller('deleted-records')
export class DeletedRecordsController {
  constructor(private readonly deleted: DeletedRecordsService) {}

  @RequirePermission('audit.read')
  @Get()
  list(@Query(new ZodValidationPipe(deletedRecordsQuerySchema)) q: DeletedRecordsQuery): Promise<DeletedRecordDto[]> {
    return this.deleted.list(q);
  }
}
