import { Controller, Get, Module, Param, Query } from '@nestjs/common';
import { statementQuerySchema, type StatementDto, type StatementQuery, type StatementRunDto } from '@glassdesk/shared';
import { RequirePermission } from '../common/decorators';
import { UuidPipe } from '../common/uuid.pipe';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { StatementsService } from './statements.service';

@Controller()
export class StatementsController {
  constructor(private readonly statements: StatementsService) {}

  /** Every business account with a balance, with its statement for the month. */
  @RequirePermission('invoices.read')
  @Get('statements')
  run(@Query(new ZodValidationPipe(statementQuerySchema)) q: StatementQuery): Promise<StatementRunDto> {
    return this.statements.forMonth(q);
  }

  /** A customer's monthly statement, built on demand. */
  @RequirePermission('invoices.read')
  @Get('customers/:id/statement')
  get(@Param('id', UuidPipe) id: string, @Query(new ZodValidationPipe(statementQuerySchema)) q: StatementQuery): Promise<StatementDto> {
    return this.statements.forCustomer(id, q);
  }
}

@Module({ controllers: [StatementsController], providers: [StatementsService] })
export class StatementsModule {}
