import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuditModule } from './audit/audit.module';
import { AuthModule } from './auth/auth.module';
import { CalendarModule } from './calendar/calendar.module';
import { CatalogModule } from './catalog/catalog.controller';
import { AppExceptionFilter } from './common/exception.filter';
import { CustomersModule } from './customers/customers.module';
import { CsrfMiddleware } from './common/csrf.middleware';
import { RequestContextMiddleware } from './context/request-context.middleware';
import { InvoicesModule } from './invoices/invoices.controller';
import { JobsModule } from './jobs/jobs.controller';
import { PaymentsModule } from './payments/payments.controller';
import { ExportsModule } from './exports/exports.controller';
import { ReportsModule } from './reports/reports.controller';
import { StatementsModule } from './statements/statements.controller';
import { StockModule } from './stock/stock.controller';
import { HealthModule } from './health/health.controller';
import { LegacyImportModule } from './legacy-import/legacy-import.controller';
import { LocationsModule } from './locations/locations.module';
import { PrismaModule } from './prisma/prisma.service';
import { PurchasingModule } from './purchasing/purchasing.module';
import { QueueModule } from './queue/queue.service';
import { QuickBooksModule } from './quickbooks/quickbooks.controller';
import { SearchModule } from './search/search.controller';
import { SequencesModule } from './sequences/sequences.module';
import { StorageModule } from './storage/storage.service';
import { SettingsModule } from './settings/settings.controller';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 1000 }]),
    PrismaModule,
    QueueModule,
    SequencesModule,
    StorageModule,
    AuditModule,
    AuthModule,
    LocationsModule,
    UsersModule,
    SettingsModule,
    QuickBooksModule,
    CalendarModule,
    CustomersModule,
    CatalogModule,
    JobsModule,
    InvoicesModule,
    PaymentsModule,
    StatementsModule,
    ExportsModule,
    LegacyImportModule,
    ReportsModule,
    StockModule,
    PurchasingModule,
    SearchModule,
    HealthModule,
  ],
  providers: [{ provide: APP_FILTER, useClass: AppExceptionFilter }],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestContextMiddleware, CsrfMiddleware).forRoutes('{*path}');
  }
}
