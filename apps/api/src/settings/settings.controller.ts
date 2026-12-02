import { Body, Controller, Get, Injectable, Module, NotFoundException, Patch } from '@nestjs/common';
import {
  businessSettingsUpdateSchema,
  type BusinessSettingsDto,
  type BusinessSettingsUpdateInput,
} from '@glassdesk/shared';
import type { BusinessSettings } from '@prisma/client';
import { AuditModule } from '../audit/audit.module';
import { AuditService } from '../audit/audit.service';
import { RequirePermission } from '../common/decorators';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { PrismaService } from '../prisma/prisma.service';

function toDto(s: BusinessSettings): BusinessSettingsDto {
  return {
    legalName: s.legalName,
    displayName: s.displayName,
    gstNumber: s.gstNumber,
    phone: s.phone,
    email: s.email,
    addressLine1: s.addressLine1,
    addressLine2: s.addressLine2,
    city: s.city,
    province: s.province,
    postalCode: s.postalCode,
    currency: s.currency,
    timezone: s.timezone,
    defaultPaymentTermsDays: s.defaultPaymentTermsDays,
  };
}

@Injectable()
export class SettingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async get(): Promise<BusinessSettingsDto> {
    const s = await this.prisma.db.businessSettings.findUnique({ where: { id: 1 } });
    if (!s) throw new NotFoundException('Business settings missing; run the seed');
    return toDto(s);
  }

  async update(input: BusinessSettingsUpdateInput): Promise<BusinessSettingsDto> {
    return this.prisma.db.$transaction(async (tx) => {
      const before = await tx.businessSettings.findUnique({ where: { id: 1 } });
      if (!before) throw new NotFoundException('Business settings missing; run the seed');
      const after = await tx.businessSettings.update({ where: { id: 1 }, data: input });
      await this.audit.record(tx, {
        entityType: 'BusinessSettings',
        entityId: '1',
        action: 'update',
        before,
        after,
        locationId: null,
      });
      return toDto(after);
    });
  }
}

@Controller('settings')
export class SettingsController {
  constructor(private readonly settings: SettingsService) {}

  @RequirePermission('settings.read')
  @Get('business')
  get(): Promise<BusinessSettingsDto> {
    return this.settings.get();
  }

  @RequirePermission('settings.manage')
  @Patch('business')
  update(
    @Body(new ZodValidationPipe(businessSettingsUpdateSchema)) body: BusinessSettingsUpdateInput,
  ): Promise<BusinessSettingsDto> {
    return this.settings.update(body);
  }
}

@Module({ imports: [AuditModule], controllers: [SettingsController], providers: [SettingsService] })
export class SettingsModule {}
