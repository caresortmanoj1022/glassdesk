import { Body, Controller, Get, Module, Param, Patch, Query } from '@nestjs/common';
import {
  calendarQuerySchema,
  rescheduleSchema,
  type CalendarEventDetailDto,
  type CalendarEventDto,
  type CalendarQuery,
  type CalendarStaffDto,
  type RescheduleInput,
} from '@glassdesk/shared';
import { AuditModule } from '../audit/audit.module';
import { RequirePermission } from '../common/decorators';
import { UuidPipe } from '../common/uuid.pipe';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { CalendarService } from './calendar.service';

@Controller('calendar')
export class CalendarController {
  constructor(private readonly calendar: CalendarService) {}

  @RequirePermission('jobs.read')
  @Get('events')
  list(@Query(new ZodValidationPipe(calendarQuerySchema)) q: CalendarQuery): Promise<CalendarEventDto[]> {
    return this.calendar.list(q);
  }

  @RequirePermission('jobs.read')
  @Get('events/:id')
  get(@Param('id', UuidPipe) id: string): Promise<CalendarEventDetailDto> {
    return this.calendar.get(id);
  }

  @RequirePermission('jobs.write')
  @Patch('events/:id')
  reschedule(
    @Param('id', UuidPipe) id: string,
    @Body(new ZodValidationPipe(rescheduleSchema)) body: RescheduleInput,
  ): Promise<CalendarEventDto> {
    return this.calendar.reschedule(id, body);
  }

  @RequirePermission('jobs.read')
  @Get('staff')
  staff(): Promise<CalendarStaffDto[]> {
    return this.calendar.staff();
  }
}

@Module({ imports: [AuditModule], controllers: [CalendarController], providers: [CalendarService] })
export class CalendarModule {}
