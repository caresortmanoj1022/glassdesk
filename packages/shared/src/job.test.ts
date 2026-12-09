import { describe, expect, it } from 'vitest';
import { canTransition, jobCreateSchema, jobLineInputSchema, jobStatusChangeSchema } from './schemas/job';
import { priceForTier } from './schemas/catalog';

const CUSTOMER = '00000000-0000-4000-8000-000000000001';
const ITEM = '00000000-0000-4000-8000-000000000002';
const TIER = '00000000-0000-4000-8000-000000000003';

describe('job status rules', () => {
  it('follows the pipeline and never jumps to invoiced or paid by hand', () => {
    expect(canTransition('QUOTE', 'SCHEDULED')).toBe(true);
    expect(canTransition('SCHEDULED', 'IN_PROGRESS')).toBe(true);
    expect(canTransition('IN_PROGRESS', 'COMPLETED')).toBe(true);
    expect(canTransition('COMPLETED', 'INVOICED')).toBe(false);
    expect(canTransition('QUOTE', 'PAID')).toBe(false);
    expect(canTransition('INVOICED', 'CANCELLED')).toBe(false);
    expect(canTransition('CANCELLED', 'QUOTE')).toBe(true);
  });

  it('needs a reason to cancel', () => {
    expect(jobStatusChangeSchema.safeParse({ to: 'CANCELLED' }).success).toBe(false);
    expect(jobStatusChangeSchema.safeParse({ to: 'CANCELLED', reason: 'Customer called' }).success).toBe(true);
  });
});

describe('job input', () => {
  it('accepts a price-list line with just an item and quantity', () => {
    expect(jobLineInputSchema.safeParse({ catalogItemId: ITEM, quantity: '2' }).success).toBe(true);
  });

  it('needs a description, type and price for a free-text line', () => {
    expect(jobLineInputSchema.safeParse({ quantity: 1, description: 'Labour' }).success).toBe(false);
    expect(jobLineInputSchema.safeParse({ quantity: 1, kind: 'SERVICE', description: 'Labour' }).success).toBe(false);
    expect(jobLineInputSchema.safeParse({ quantity: 1, kind: 'SERVICE', description: 'Labour', unitPriceCents: 5000 }).success).toBe(true);
  });

  it('rejects zero, negative and over-precise quantities', () => {
    for (const quantity of ['0', '-1', '1.2345', 'abc']) {
      expect(jobLineInputSchema.safeParse({ catalogItemId: ITEM, quantity }).success).toBe(false);
    }
  });

  it('checks the schedule', () => {
    const start = '2026-12-10T16:00:00Z';
    expect(jobCreateSchema.safeParse({ customerId: CUSTOMER, scheduledStart: start }).success).toBe(false);
    expect(jobCreateSchema.safeParse({ customerId: CUSTOMER, scheduledStart: start, scheduledEnd: start }).success).toBe(false);
    expect(jobCreateSchema.safeParse({ customerId: CUSTOMER, status: 'SCHEDULED' }).success).toBe(false);
    expect(
      jobCreateSchema.safeParse({ customerId: CUSTOMER, status: 'SCHEDULED', scheduledStart: start, scheduledEnd: '2026-12-10T17:00:00Z' }).success,
    ).toBe(true);
  });
});

describe('priceForTier', () => {
  it('uses the price-level override, or the default price', () => {
    const item = { defaultPriceCents: 10000, prices: [{ priceTierId: TIER, priceCents: 9000 }] };
    expect(priceForTier(item, TIER)).toBe(9000);
    expect(priceForTier(item, ITEM)).toBe(10000);
    expect(priceForTier(item, null)).toBe(10000);
  });
});
