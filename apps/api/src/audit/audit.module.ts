import { Module } from '@nestjs/common';
import { AuditLogService } from './audit-log.service';
import { AuditController, DeletedRecordsController } from './audit.controller';
import { AuditService } from './audit.service';
import { DeletedRecordsService } from './deleted-records.service';

@Module({
  controllers: [AuditController, DeletedRecordsController],
  providers: [AuditService, AuditLogService, DeletedRecordsService],
  exports: [AuditService],
})
export class AuditModule {}
