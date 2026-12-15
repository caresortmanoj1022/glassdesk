import { Controller, Get, Module, Param, Query } from '@nestjs/common';
import { statementQuerySchema, type StatementDto, type StatementQuery } from '@glassdesk/shared';
import { RequirePermission } from '../common/decorators';
import { UuidPipe } from '../common/uuid.pipe';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { StatementsService } from './statements.service';

@Controller('customers')
export class StatementsController {
  constructor(private readonly statements: StatementsService) {}

  /** A customer's monthly statement, built on demand. */
  @RequirePermission('invoices.read')
  @Get(':id/statement')
  get(@Param('id', UuidPipe) id: string, @Query(new ZodValidationPipe(statementQuerySchema)) q: StatementQuery): Promise<StatementDto> {
    return this.statements.forCustomer(id, q);
  }
}

@Module({ controllers: [StatementsController], providers: [StatementsService] })
export class StatementsModule {}
