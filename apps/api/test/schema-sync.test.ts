import { Prisma } from '@prisma/client';
import {
  CUSTOMER_TYPES,
  INVOICE_STATUSES,
  ITEM_KINDS,
  JOB_STATUSES,
  PAYMENT_METHODS,
  PURCHASE_ORDER_STATUSES,
  ROLES,
  STOCK_COUNT_STATUSES,
  STOCK_MOVEMENT_TYPES,
} from '@glassdesk/shared';
import { describe, expect, it } from 'vitest';

describe('shared enums match the Prisma schema', () => {
  const enums = Object.fromEntries(Prisma.dmmf.datamodel.enums.map((e) => [e.name, e.values.map((v) => v.name)]));
  it.each([
    ['Role', ROLES],
    ['JobStatus', JOB_STATUSES],
    ['CustomerType', CUSTOMER_TYPES],
    ['ItemKind', ITEM_KINDS],
    ['InvoiceStatus', INVOICE_STATUSES],
    ['PaymentMethod', PAYMENT_METHODS],
    ['StockMovementType', STOCK_MOVEMENT_TYPES],
    ['StockCountStatus', STOCK_COUNT_STATUSES],
    ['PurchaseOrderStatus', PURCHASE_ORDER_STATUSES],
  ])('%s', (name, values) => {
    expect(enums[name]).toEqual([...values]);
  });
});
