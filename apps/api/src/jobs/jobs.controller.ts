import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Module,
  Param,
  Patch,
  Post,
  Query,
  Res,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import {
  PHOTO_MAX_BYTES,
  jobCreateSchema,
  jobPhotoCaptionSchema,
  jobListQuerySchema,
  jobMoveSchema,
  jobNoteCreateSchema,
  jobStatusChangeSchema,
  jobUpdateSchema,
  type JobCreateInput,
  type JobDto,
  type JobListQuery,
  type JobNoteCreateInput,
  type JobNoteDto,
  type JobPhotoDto,
  type JobMoveInput,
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
import { PurchasingModule } from '../purchasing/purchasing.module';
import { StockModule } from '../stock/stock.controller';
import { JobsService, type UploadedPhoto } from './jobs.service';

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

  @RequirePermission('jobs.move')
  @Post(':id/move')
  @HttpCode(200)
  move(@Param('id', UuidPipe) id: string, @Body(new ZodValidationPipe(jobMoveSchema)) body: JobMoveInput): Promise<JobDto> {
    return this.jobs.move(id, body);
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
  @Post(':id/photos')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: PHOTO_MAX_BYTES, files: 1 } }))
  addPhoto(
    @Param('id', UuidPipe) id: string,
    @UploadedFile() file: UploadedPhoto | undefined,
    @Body(new ZodValidationPipe(jobPhotoCaptionSchema)) body: { caption?: string | null },
  ): Promise<JobPhotoDto> {
    return this.jobs.addPhoto(id, file, body.caption);
  }

  @RequirePermission('jobs.read')
  @Get(':id/photos/:photoId')
  async photo(
    @Param('id', UuidPipe) id: string,
    @Param('photoId', UuidPipe) photoId: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const p = await this.jobs.getPhoto(id, photoId);
    res.set({
      'Content-Type': p.mimeType,
      'Content-Length': String(p.data.length),
      'Content-Disposition': `inline; filename="${p.fileName}"`,
      // Behind the login; the browser may keep it for an hour, shared caches never.
      'Cache-Control': 'private, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
    });
    return new StreamableFile(p.data);
  }

  @RequirePermission('jobs.write')
  @Delete(':id/photos/:photoId')
  @HttpCode(204)
  removePhoto(@Param('id', UuidPipe) id: string, @Param('photoId', UuidPipe) photoId: string): Promise<void> {
    return this.jobs.removePhoto(id, photoId);
  }

  @RequirePermission('jobs.write')
  @Delete(':id/notes/:noteId')
  @HttpCode(204)
  removeNote(@Param('id', UuidPipe) id: string, @Param('noteId', UuidPipe) noteId: string): Promise<void> {
    return this.jobs.removeNote(id, noteId);
  }

  @RequirePermission('jobs.write')
  @Post(':id/notes/:noteId/restore')
  @HttpCode(204)
  restoreNote(@Param('id', UuidPipe) id: string, @Param('noteId', UuidPipe) noteId: string): Promise<void> {
    return this.jobs.restoreNote(id, noteId);
  }

  @RequirePermission('jobs.write')
  @Post(':id/photos/:photoId/restore')
  @HttpCode(204)
  restorePhoto(@Param('id', UuidPipe) id: string, @Param('photoId', UuidPipe) photoId: string): Promise<void> {
    return this.jobs.restorePhoto(id, photoId);
  }
}

@Module({ imports: [AuditModule, StockModule, PurchasingModule], controllers: [JobsController], providers: [JobsService] })
export class JobsModule {}
