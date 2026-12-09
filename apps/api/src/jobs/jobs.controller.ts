import { Body, Controller, Delete, Get, HttpCode, Module, Param, Patch, Post, Query } from '@nestjs/common';
import {
  jobCreateSchema,
  jobListQuerySchema,
  jobNoteCreateSchema,
  jobStatusChangeSchema,
  jobUpdateSchema,
  type JobCreateInput,
  type JobDto,
  type JobListQuery,
  type JobNoteCreateInput,
  type JobNoteDto,
  type JobStatusChangeInput,
  type JobSummaryDto,
  type JobUpdateInput,
  type Paginated,
} from '@glassdesk/shared';
import { AuditModule } from '../audit/audit.module';
import { RequirePermission } from '../common/decorators';
import { UuidPipe } from '../common/uuid.pipe';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { requireAuth } from '../context/request-context';
import { JobsService } from './jobs.service';

@Controller('jobs')
export class JobsController {
  constructor(private readonly jobs: JobsService) {}

  @RequirePermission('jobs.read')
  @Get()
  list(@Query(new ZodValidationPipe(jobListQuerySchema)) q: JobListQuery): Promise<Paginated<JobSummaryDto>> {
    const canWrite = requireAuth().permissions.has('jobs.write');
    return this.jobs.list({ ...q, includeDeleted: q.includeDeleted && canWrite });
  }

  @RequirePermission('jobs.read')
  @Get(':id')
  get(@Param('id', UuidPipe) id: string): Promise<JobDto> {
    return this.jobs.get(id);
  }

  @RequirePermission('jobs.write')
  @Post()
  create(@Body(new ZodValidationPipe(jobCreateSchema)) body: JobCreateInput): Promise<JobDto> {
    return this.jobs.create(body);
  }

  @RequirePermission('jobs.write')
  @Patch(':id')
  update(@Param('id', UuidPipe) id: string, @Body(new ZodValidationPipe(jobUpdateSchema)) body: JobUpdateInput): Promise<JobDto> {
    return this.jobs.update(id, body);
  }

  @RequirePermission('jobs.write')
  @Post(':id/status')
  @HttpCode(200)
  changeStatus(
    @Param('id', UuidPipe) id: string,
    @Body(new ZodValidationPipe(jobStatusChangeSchema)) body: JobStatusChangeInput,
  ): Promise<JobDto> {
    return this.jobs.changeStatus(id, body);
  }

  @RequirePermission('jobs.write')
  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', UuidPipe) id: string): Promise<void> {
    return this.jobs.remove(id);
  }

  @RequirePermission('jobs.write')
  @Post(':id/restore')
  @HttpCode(200)
  restore(@Param('id', UuidPipe) id: string): Promise<JobDto> {
    return this.jobs.restore(id);
  }

  @RequirePermission('jobs.write')
  @Post(':id/notes')
  addNote(@Param('id', UuidPipe) id: string, @Body(new ZodValidationPipe(jobNoteCreateSchema)) body: JobNoteCreateInput): Promise<JobNoteDto> {
    return this.jobs.addNote(id, body.body);
  }

  @RequirePermission('jobs.write')
  @Delete(':id/notes/:noteId')
  @HttpCode(204)
  removeNote(@Param('id', UuidPipe) id: string, @Param('noteId', UuidPipe) noteId: string): Promise<void> {
    return this.jobs.removeNote(id, noteId);
  }
}

@Module({ imports: [AuditModule], controllers: [JobsController], providers: [JobsService] })
export class JobsModule {}
