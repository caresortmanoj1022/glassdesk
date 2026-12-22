import { z } from 'zod';
import { email, optionalText, queryBool, uuid } from './common';
import { isoDaySchema } from './export';
import { milli } from './stock';

const emptyToNull = (v: unknown) => (v === '' ? null : v);

// ───────── Suppliers

export const supplierSchema = z.object({
  name: z.string().trim().min(1, 'Enter the supplier name').max(150),
  contactName: optionalText(100),
  phone: optionalText(30),
  email: z.preprocess(emptyToNull, email.nullable().optional()),
  /** Our account number with this supplier. */
  accountNumber: optionalText(50),
  notes: optionalText(2000),
});
export type SupplierInput = z.infer<typeof supplierSchema>;
export const supplierUpdateSchema = supplierSchema.partial();
export type SupplierUpdateInput = z.infer<typeof supplierUpdateSchema>;

export const supplierListQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  includeDeleted: queryBool,
});
export type SupplierListQuery = z.infer<typeof supplierListQuerySchema>;

export interface SupplierDto {
  id: string;
  name: string;
  contactName: string | null;
  phone: string | null;
  email: string | null;
  accountNumber: string | null;
  notes: string | null;
  deletedAt: string | null;
  /** Orders placed and not yet fully delivered, at the locations being viewed. */
  openOrders: number;
}

export interface SupplierDetailDto extends SupplierDto {
  /** The supplier's own part numbers, remembered from earlier orders. */
  parts: { itemId: string; code: string; name: string; supplierCode: string }[];
}

// ───────── Purchase orders

export const PURCHASE_ORDER_STATUSES = ['DRAFT', 'ORDERED', 'PARTLY_RECEIVED', 'RECEIVED', 'CANCELLED'] as const;
export type PurchaseOrderStatus = (typeof PURCHASE_ORDER_STATUSES)[number];
export const PURCHASE_ORDER_STATUS_LABELS: Record<PurchaseOrderStatus, string> = {
  DRAFT: 'Draft',
  ORDERED: 'Ordered',
  PARTLY_RECEIVED: 'Part received',
  RECEIVED: 'Received',
  CANCELLED: 'Cancelled',
};
/** Placed with the supplier and still waiting for some of it. */
export const OPEN_PURCHASE_ORDER_STATUSES: readonly PurchaseOrderStatus[] = ['ORDERED', 'PARTLY_RECEIVED'];

const orderLineSchema = z.object({
  itemId: uuid,
  /** Parsed to thousandths. */
  quantity: milli({ signed: false, allowZero: false }),
  /** Cost of one unit before GST. */
  unitCostCents: z.number().int().min(0).max(100_000_000),
  /** The supplier's own part number; remembered for the next order from this supplier. */
  supplierCode: optionalText(50),
  /** The job this part is for, if ordered for one. */
  jobId: uuid.nullable().optional(),
});

/** The parts of an order that can change after it is placed. */
const orderDetails = {
  /** The supplier's order or confirmation number. */
  supplierReference: optionalText(50),
  expectedDate: z.preprocess(emptyToNull, isoDaySchema.nullable().optional()),
  note: optionalText(1000),
};

export const purchaseOrderSchema = z.object({
  supplierId: uuid,
  /** Needed when viewing all locations; otherwise the location being viewed. */
  locationId: uuid.optional(),
  ...orderDetails,
  lines: z.array(orderLineSchema).max(100),
});
export type PurchaseOrderInput = z.infer<typeof purchaseOrderSchema>;

export const purchaseOrderDetailsSchema = z.object(orderDetails);
export type PurchaseOrderDetailsInput = z.infer<typeof purchaseOrderDetailsSchema>;

export const purchaseOrderReceiveSchema = z
  .object({
    lines: z
      .array(
        z.object({
          lineId: uuid,
          /** What arrived, parsed to thousandths. */
          quantity: milli({ signed: false, allowZero: false }),
          /** Cost of one unit on the supplier's invoice, if it differs from the order. */
          unitCostCents: z.number().int().min(0).max(100_000_000).optional(),
        }),
      )
      .min(1, 'Enter what arrived')
      .max(100),
    note: optionalText(500),
  })
  .refine((v) => new Set(v.lines.map((l) => l.lineId)).size === v.lines.length, { path: ['lines'], message: 'A line is listed twice' });
export type PurchaseOrderReceiveInput = z.infer<typeof purchaseOrderReceiveSchema>;

export const purchaseOrderCloseSchema = z.object({ reason: z.string().trim().min(3, 'Say why').max(500) });
export type PurchaseOrderCloseInput = z.infer<typeof purchaseOrderCloseSchema>;

export const purchaseOrderListQuerySchema = z.object({
  /** open = placed and waiting for delivery. */
  status: z.enum(['draft', 'open', 'received', 'cancelled', 'all']).default('all'),
  supplierId: uuid.optional(),
});
export type PurchaseOrderListQuery = z.infer<typeof purchaseOrderListQuerySchema>;

export interface PurchaseOrderSummaryDto {
  id: string;
  number: number;
  status: PurchaseOrderStatus;
  locationId: string;
  locationCode: string;
  supplier: { id: string; name: string };
  supplierReference: string | null;
  /** YYYY-MM-DD */
  expectedDate: string | null;
  createdAt: string;
  orderedAt: string | null;
  /** Ordered quantities at the order's costs, before GST. */
  totalCents: number;
  lineCount: number;
  /** Lines still waiting for some of their quantity. */
  linesOutstanding: number;
}

export interface PurchaseOrderLineDto {
  id: string;
  itemId: string;
  code: string;
  name: string;
  unit: string;
  supplierCode: string | null;
  quantity: number;
  unitCostCents: number;
  totalCents: number;
  /** Delivered so far. */
  received: number;
  job: { id: string; number: number; customerName: string } | null;
}

export interface PurchaseOrderDeliveryDto {
  at: string;
  by: string | null;
  note: string | null;
  lines: { lineId: string; code: string; quantity: number; valueCents: number }[];
}

export interface PurchaseOrderDto extends PurchaseOrderSummaryDto {
  note: string | null;
  createdBy: string | null;
  orderedBy: string | null;
  closedAt: string | null;
  closedBy: string | null;
  closeReason: string | null;
  lines: PurchaseOrderLineDto[];
  /** Deliveries, oldest first. */
  deliveries: PurchaseOrderDeliveryDto[];
}

/** A part on order for a job, shown on the job page (no costs: technicians see it too). */
export interface JobPartOnOrderDto {
  orderId: string;
  orderNumber: number;
  status: PurchaseOrderStatus;
  supplierName: string;
  expectedDate: string | null;
  code: string;
  name: string;
  quantity: number;
  received: number;
}
