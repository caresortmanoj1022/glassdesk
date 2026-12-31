import type { CustomerDto } from '@glassdesk/shared';
import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CUSTOMER_ID } from '@/test/fixtures';
import { fakeApi, renderWithQuery, type ApiCall } from '@/test/render';
import { CustomerForm } from './customer-form';

const TIERS = [{ id: '44444444-4444-4444-8444-444444444444', name: 'Dealer' }];

function setUp(
  initial?: CustomerDto,
  save: unknown = (body: unknown) => ({ id: CUSTOMER_ID, ...(body as object) }),
) {
  const calls = fakeApi([
    ['GET', '/customers/price-tiers', TIERS],
    ['POST', '/customers', save],
    ['PATCH', `/customers/${CUSTOMER_ID}`, save],
  ]);
  const onDone = vi.fn();
  return { calls, onDone, ...renderWithQuery(<CustomerForm initial={initial} onDone={onDone} />) };
}
const sent = (calls: ApiCall[]) => calls.filter((c) => c.method !== 'GET');

describe('CustomerForm', () => {
  it('needs a first or last name for a retail customer, and sends nothing until there is one', async () => {
    const { user, calls, onDone } = setUp();
    await user.click(screen.getByRole('button', { name: 'Add customer' }));
    expect(await screen.findByText('Enter a first or last name')).toBeInTheDocument();
    expect(sent(calls)).toHaveLength(0);

    await user.type(screen.getByLabelText('Last name'), 'Whyte');
    await user.type(screen.getByLabelText('Phone'), '780-555-0102');
    await user.click(screen.getByRole('button', { name: 'Add customer' }));
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(sent(calls)[0]).toMatchObject({
      method: 'POST',
      path: '/customers',
      body: { type: 'RETAIL', lastName: 'Whyte', phone: '780-555-0102' },
    });
  });

  it('sets up a business account with its company name, price level, terms and PO rule', async () => {
    const { user, calls, onDone } = setUp();
    await user.click(screen.getByRole('radio', { name: 'Business account' }));
    await user.click(screen.getByRole('button', { name: 'Add customer' }));
    expect(await screen.findByText('Enter the company name')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Company name'), 'Prairie Haulage');
    await user.selectOptions(await screen.findByLabelText('Price level'), 'Dealer');
    await user.selectOptions(screen.getByLabelText('Payment terms'), 'Net 30 days');
    await user.click(screen.getByRole('checkbox', { name: 'PO number required on every invoice' }));
    await user.click(screen.getByRole('button', { name: 'Add customer' }));

    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(sent(calls)[0]!.body).toMatchObject({
      type: 'BUSINESS',
      companyName: 'Prairie Haulage',
      priceTierId: TIERS[0]!.id,
      paymentTermsDays: 30,
      poRequired: true,
    });
  });

  it('drops the exemption reason when tax exempt is unticked again', async () => {
    const { user, calls, onDone } = setUp();
    await user.type(screen.getByLabelText('First name'), 'Dana');
    await user.click(screen.getByRole('checkbox', { name: /Tax exempt/ }));
    await user.type(screen.getByLabelText('Reason for exemption'), 'Status card 123');
    await user.click(screen.getByRole('checkbox', { name: /Tax exempt/ }));
    expect(screen.queryByLabelText('Reason for exemption')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Add customer' }));

    await waitFor(() => expect(onDone).toHaveBeenCalled());
    const body = sent(calls)[0]!.body as Record<string, unknown>;
    expect(body.taxExempt).toBe(false);
    expect(body.taxExemptReason ?? null).toBeNull();
  });

  it('edits an existing customer in place and keeps terms that are not in the usual list', async () => {
    const existing = {
      id: CUSTOMER_ID,
      type: 'BUSINESS',
      companyName: 'Prairie Haulage',
      paymentTermsDays: 90,
    } as CustomerDto;
    const { user, calls, onDone } = setUp(existing);
    expect(screen.getByLabelText('Payment terms')).toHaveDisplayValue('Net 90 days');

    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(sent(calls)[0]).toMatchObject({
      method: 'PATCH',
      path: `/customers/${CUSTOMER_ID}`,
      body: { paymentTermsDays: 90 },
    });
  });

  it("shows the API's message when saving fails", async () => {
    const { user, onDone } = setUp(undefined, {
      status: 409,
      body: { message: 'A customer with this phone number already exists' },
    });
    await user.type(screen.getByLabelText('First name'), 'Dana');
    await user.click(screen.getByRole('button', { name: 'Add customer' }));
    expect(
      await screen.findByText('A customer with this phone number already exists'),
    ).toBeInTheDocument();
    expect(onDone).not.toHaveBeenCalled();
  });
});
