import { BadRequestException, Body, Controller, HttpCode, Module, Post, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { IMPORT_MAX_FILE_BYTES, legacyImportRequestSchema, type LegacyImportRequest, type LegacyImportResultDto } from '@glassdesk/shared';
import { RequirePermission } from '../common/decorators';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { requireAuth } from '../context/request-context';
import { PrismaService } from '../prisma/prisma.service';
import { importLegacy, type LegacyFiles } from './legacy-import';
import { convertUrable } from './urable';

interface UploadedCsv {
  buffer: Buffer;
  originalname: string;
  size: number;
}
type Uploads = Partial<Record<'customers' | 'jobs' | 'lines', UploadedCsv[]>>;

/**
 * Settings → Import: the same import as `pnpm import:legacy`, for the owner to run from the
 * browser. "Check" is a trial run (everything checked, nothing saved); "Import" saves.
 */
@Controller('imports')
export class LegacyImportController {
  constructor(private readonly prisma: PrismaService) {}

  @RequirePermission('data.import')
  @Post('legacy')
  @HttpCode(200)
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'customers', maxCount: 1 },
        { name: 'jobs', maxCount: 1 },
        { name: 'lines', maxCount: 1 },
      ],
      { limits: { fileSize: IMPORT_MAX_FILE_BYTES, files: 3 } },
    ),
  )
  async run(@UploadedFiles() uploads: Uploads | undefined, @Body(new ZodValidationPipe(legacyImportRequestSchema)) body: LegacyImportRequest): Promise<LegacyImportResultDto> {
    const auth = requireAuth();
    const text = (name: keyof Uploads) => uploads?.[name]?.[0]?.buffer.toString('utf8');
    const customers = text('customers');
    const jobs = text('jobs');
    if (!customers || !jobs) throw new BadRequestException('Choose the customers file and the jobs file');

    let files: LegacyFiles = { customers, jobs, lines: body.format === 'TEMPLATE' ? text('lines') : undefined };
    let extra = { mergedCustomers: 0, cardsRemoved: 0 };
    let notes: string[] = [];
    if (body.format === 'URABLE') {
      const shop = await this.prisma.db.location.findFirst({ where: { id: body.locationId, deletedAt: null }, select: { code: true } });
      if (!shop) throw new BadRequestException('That shop was not found');
      try {
        const u = convertUrable(customers, jobs, { shop: shop.code });
        files = u.files;
        notes = u.warnings;
        extra = { mergedCustomers: u.mergedCustomers, cardsRemoved: u.cardsRemoved };
      } catch (e) {
        throw new BadRequestException((e as Error).message);
      }
    }

    const me = await this.prisma.db.user.findFirst({ where: { id: auth.userId }, select: { email: true } });
    if (!me) throw new BadRequestException('Your account was not found');
    // Unscoped client: like a migration, this one-time import reads and writes every shop at once
    // (customers, jobs, invoices, payments, counters). Only the owner can run it (data.import),
    // and everything it saves is in the audit log under the owner.
    const report = await importLegacy(this.prisma.system, files, { ownerEmail: me.email, commit: body.commit });
    return { ...report, warnings: [...notes, ...report.warnings], ...extra };
  }
}

@Module({ controllers: [LegacyImportController] })
export class LegacyImportModule {}
