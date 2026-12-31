import {
  ROLE_PERMISSIONS,
  type InvoiceSummaryDto,
  type LocationSummary,
  type MeResponse,
  type Role,
} from '@glassdesk/shared';

const shop = (id: string, code: string, name: string): LocationSummary => ({
  id,
  code,
  name,
  timezone: 'America/Edmonton',
  opensAt: '08:30',
  closesAt: '17:00',
  openDays: [1, 2, 3, 4, 5, 6],
});

export const NISKU = shop('11111111-1111-4111-8111-111111111111', 'NIS', 'Nisku');
export const LEDUC = shop('22222222-2222-4222-8222-222222222222', 'LED', 'Leduc');

/** The signed-in person as `/auth/me` returns them. */
export function me(
  role: Role,
  locations: LocationSummary[],
  activeLocationId: string | null = locations[0]?.id ?? null,
): MeResponse {
  const user = {
    id: '99999999-9999-4999-8999-999999999999',
    name: 'Sam Test',
    email: 'sam@example.com',
    role,
  };
  return {
    user,
    actingUser: null,
    effectiveRole: role,
    permissions: [...ROLE_PERMISSIONS[role]],
    locations,
    activeLocationId,
    canSeeAllLocations: role === 'OWNER',
  };
}

let n = 100;
/** An unpaid invoice for the test customer. */
export function openInvoice(
  balanceCents: number,
  issueDate: string,
  location = NISKU,
): InvoiceSummaryDto {
  const number = n++;
  return {
    id: `00000000-0000-4000-8000-${String(number).padStart(12, '0')}`,
    number,
    status: 'ISSUED',
    locationId: location.id,
    locationCode: location.code,
    jobId: `00000000-0000-4000-9000-${String(number).padStart(12, '0')}`,
    jobNumber: number,
    customerId: CUSTOMER_ID,
    billToName: 'Prairie Haulage',
    poNumber: null,
    issueDate,
    dueDate: issueDate,
    totalCents: balanceCents,
    amountPaidCents: 0,
    balanceCents,
    overdue: false,
  };
}

export const CUSTOMER_ID = '33333333-3333-4333-8333-333333333333';
