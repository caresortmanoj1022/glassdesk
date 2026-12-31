import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CUSTOMER_ID, LEDUC, me, NISKU, openInvoice } from '@/test/fixtures';
import { fakeApi, renderWithQuery, type ApiCall } from '@/test/render';
import { ReceivePaymentDialog } from './receive-payment-dialog';

// Out of date order on purpose: the dialog fills the oldest first, whatever order they arrive in.
const newer = openInvoice(30000, '2026-12-10');
const oldest = openInvoice(10000, '2026-11-02');
const middle = openInvoice(20000, '2026-11-20');

function setUp(who = me('MANAGER', [NISKU])) {
  const calls = fakeApi([
    ['GET', '/auth/me', who],
    ['GET', '/invoices', { items: [newer, oldest, middle], nextCursor: null }],
    ['POST', '/payments', (body: unknown) => ({ id: 'p1', ...(body as object) })],
  ]);
  const onClose = vi.fn();
  const view = renderWithQuery(
    <ReceivePaymentDialog
      customerId={CUSTOMER_ID}
      customerName="Prairie Haulage"
      mode={{ kind: 'new' }}
      onClose={onClose}
    />,
  );
  return { calls, onClose, ...view };
}

const amountFor = (inv: { number: number }) =>
  screen.getByRole('textbox', { name: `Amount for invoice #${inv.number}` });
const posted = (calls: ApiCall[]) => calls.filter((c) => c.method === 'POST');

describe('ReceivePaymentDialog', () => {
  it('starts with the whole balance, spread over the invoices oldest first', async () => {
    setUp();
    await waitFor(() => expect(screen.getByLabelText('Amount received')).toHaveValue('600.00'));
    const rows = screen.getAllByTestId('pay-invoice').map((r) => r.textContent);
    expect(rows[0]).toContain(`#${oldest.number}`);
    expect(rows[2]).toContain(`#${newer.number}`);
    expect(amountFor(oldest)).toHaveValue('100.00');
    expect(amountFor(middle)).toHaveValue('200.00');
    expect(amountFor(newer)).toHaveValue('300.00');
  });

  it('pays the oldest invoices first when less comes in, and saves just that', async () => {
    const { user, calls, onClose } = setUp();
    const amount = screen.getByLabelText('Amount received');
    await waitFor(() => expect(amount).toHaveValue('600.00'));

    await user.clear(amount);
    await user.type(amount, '250');
    expect(amountFor(oldest)).toHaveValue('100.00');
    expect(amountFor(middle)).toHaveValue('150.00');
    expect(amountFor(newer)).toHaveValue('');

    await user.type(screen.getByLabelText(/Reference/), '4417');
    await user.click(screen.getByRole('button', { name: 'Save payment' }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(posted(calls)).toHaveLength(1);
    expect(posted(calls)[0]!.body).toEqual({
      customerId: CUSTOMER_ID,
      method: 'CHEQUE',
      amountCents: 25000,
      reference: '4417',
      allocations: [
        { invoiceId: oldest.id, amountCents: 10000 },
        { invoiceId: middle.id, amountCents: 15000 },
      ],
    });
  });

  it('keeps what is more than owing as credit on the account', async () => {
    const { user } = setUp();
    const amount = screen.getByLabelText('Amount received');
    await waitFor(() => expect(amount).toHaveValue('600.00'));
    await user.clear(amount);
    await user.type(amount, '650');
    expect(screen.getByTestId('pay-credit')).toHaveTextContent('$50.00');
  });

  it('refuses more on an invoice than it owes, or more in total than came in, without saving', async () => {
    const { user, calls } = setUp();
    await waitFor(() => expect(amountFor(oldest)).toHaveValue('100.00'));

    await user.clear(amountFor(oldest));
    await user.type(amountFor(oldest), '120');
    await user.click(screen.getByRole('button', { name: 'Save payment' }));
    expect(
      await screen.findByText(`Invoice #${oldest.number}: enter at most $100.00`),
    ).toBeInTheDocument();

    await user.clear(amountFor(oldest));
    await user.type(amountFor(oldest), '100');
    await user.clear(screen.getByLabelText('Amount received'));
    await user.type(screen.getByLabelText('Amount received'), '500');
    await user.click(screen.getByRole('button', { name: 'Save payment' }));
    expect(
      await screen.findByText('The amounts for the invoices add up to more than the payment'),
    ).toBeInTheDocument();
    expect(posted(calls)).toHaveLength(0);
  });

  it('asks the owner viewing all locations which shop took the money', async () => {
    const { user, calls } = setUp(me('OWNER', [NISKU, LEDUC], null));
    await waitFor(() => expect(screen.getByLabelText('Amount received')).toHaveValue('600.00'));

    await user.click(screen.getByRole('button', { name: 'Save payment' }));
    expect(
      await screen.findByText('Choose the location that received the payment'),
    ).toBeInTheDocument();
    expect(posted(calls)).toHaveLength(0);

    await user.selectOptions(screen.getByLabelText('Received at'), 'Leduc');
    await user.click(screen.getByRole('button', { name: 'Save payment' }));
    await waitFor(() => expect(posted(calls)).toHaveLength(1));
    expect(posted(calls)[0]!.body).toMatchObject({ locationId: LEDUC.id, amountCents: 60000 });
  });
});
