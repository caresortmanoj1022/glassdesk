import { BadRequestException } from '@nestjs/common';
import { bookingOutsideHours } from '@glassdesk/shared';
import type { Tx } from '../prisma/types';

const same = (a: Date | null, b: Date | null) => (a?.getTime() ?? null) === (b?.getTime() ?? null);

/**
 * Refuses a booking outside the location's opening hours. Only the start and/or end that differ
 * from `before` are checked, so a booking made before the hours changed can still be adjusted.
 */
export async function assertWithinOpeningHours(
  tx: Tx,
  locationId: string,
  start: Date | null,
  end: Date | null,
  before: { start: Date | null; end: Date | null } = { start: null, end: null },
): Promise<void> {
  if (!start || !end) return;
  const edges = { start: !same(start, before.start), end: !same(end, before.end) };
  if (!edges.start && !edges.end) return;
  const location = await tx.location.findFirst({
    where: { id: locationId },
    select: { name: true, timezone: true, opensAt: true, closesAt: true, openDays: true },
  });
  if (!location) throw new BadRequestException('Location not found');
  const problem = bookingOutsideHours(location, start, end, edges);
  if (problem) throw new BadRequestException(problem);
}
