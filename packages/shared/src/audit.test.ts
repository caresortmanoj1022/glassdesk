import { describe, expect, it } from 'vitest';
import { auditActionLabel, auditChanges, auditEntityLabel, fieldLabel, formatAuditValue } from './schemas/audit';

describe('activity log helpers', () => {
  it('names fields the way a person would', () => {
    expect(fieldLabel('scheduledStart')).toBe('Scheduled start');
    expect(fieldLabel('unitPriceCents')).toBe('Unit price');
    expect(fieldLabel('rateBps')).toBe('Rate');
    expect(fieldLabel('vin')).toBe('VIN');
    expect(fieldLabel('gstNumber')).toBe('GST number');
  });

  it('formats money, rates, yes/no, empty and long text', () => {
    expect(formatAuditValue('totalCents', 123456)).toBe('$1,234.56');
    expect(formatAuditValue('rateBps', 500)).toBe('5%');
    expect(formatAuditValue('taxExempt', true)).toBe('Yes');
    expect(formatAuditValue('poNumber', null)).toBe('—');
    expect(formatAuditValue('poNumber', '')).toBe('—');
    expect(formatAuditValue('notes', 'x'.repeat(500))).toHaveLength(120);
    expect(formatAuditValue('status', 'IN_PROGRESS')).toBe('In progress');
    expect(formatAuditValue('poNumber', 'PO_77')).toBe('PO_77');
  });

  it('shows timestamps in the business time zone', () => {
    // 17:30 UTC is 10:30 AM in Edmonton in winter.
    expect(formatAuditValue('scheduledStart', '2026-12-17T17:30:00.000Z')).toMatch(/Dec.*17.*2026.*10:30/);
  });

  it('lists only the fields that changed, without ids or bookkeeping', () => {
    const before = { id: 'x', customerId: 'a', poNumber: null, notes: 'old', updatedAt: '2026-01-01T00:00:00Z', subtotalCents: 1000, lines: [1] };
    const after = { id: 'x', customerId: 'b', poNumber: 'PO-9', notes: 'old', updatedAt: '2026-01-02T00:00:00Z', subtotalCents: 2500, lines: [1] };
    expect(auditChanges(before, after)).toEqual([
      { field: 'poNumber', label: 'PO number', from: '—', to: 'PO-9' },
      { field: 'subtotalCents', label: 'Subtotal', from: '$10.00', to: '$25.00' },
    ]);
  });

  it('has nothing to compare for a create or a sign-in', () => {
    expect(auditChanges(null, { name: 'New' })).toEqual([]);
    expect(auditChanges(undefined, undefined)).toEqual([]);
  });

  it('falls back to the raw names for kinds and actions it does not know', () => {
    expect(auditEntityLabel('Job')).toBe('Job');
    expect(auditEntityLabel('Mystery')).toBe('Mystery');
    expect(auditActionLabel('delete')).toBe('Deleted');
    expect(auditActionLabel('some_new_thing')).toBe('some new thing');
  });
});
