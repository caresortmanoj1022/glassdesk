'use client';

import type { QuickBooksAccountingDto, QuickBooksConnectionDto } from '@glassdesk/shared';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, Badge, Card } from '@/components/ui/card';
import { Field, Select } from '@/components/ui/input';
import { errorMessage } from '@/lib/api';
import { useQuickBooksAccounting, useSetQuickBooksAccounting } from './use-quickbooks';

/** The income account new items use, and the QuickBooks tax code for each GlassDesk tax, for one company. */
export function AccountingCard({
  connection,
  shopName,
}: {
  connection: QuickBooksConnectionDto;
  shopName?: string;
}) {
  const accounting = useQuickBooksAccounting(connection.id);
  return (
    <Card className="p-5" data-testid="quickbooks-accounting">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-semibold">Accounts and tax codes{shopName ? ` · ${shopName}` : ''}</h2>
        {accounting.data && !accounting.data.saved && (
          <Badge tone="warning">Picked automatically</Badge>
        )}
      </div>
      <p className="mt-1 text-sm text-muted">
        Where sales and supplier bills are recorded in QuickBooks, and which QuickBooks tax code
        each tax becomes (bills use your shop&apos;s GST code too). Used for what is sent from now
        on; records already in QuickBooks keep theirs.
      </p>
      {accounting.isPending && <div className="mt-4 h-32 animate-pulse rounded-lg bg-surface-2" />}
      {accounting.isError && (
        <div className="mt-4">
          <Alert>{errorMessage(accounting.error)}</Alert>
        </div>
      )}
      {accounting.data && (
        <AccountingForm key={accounting.data.connectionId} data={accounting.data} />
      )}
    </Card>
  );
}

function AccountingForm({ data }: { data: QuickBooksAccountingDto }) {
  const save = useSetQuickBooksAccounting(data.connectionId);
  const [income, setIncome] = useState(data.incomeAccountId ?? '');
  const [expense, setExpense] = useState(data.expenseAccountId ?? '');
  const [codes, setCodes] = useState<Record<string, string>>(
    Object.fromEntries(data.taxes.map((t) => [t.key, t.taxCodeId ?? ''])),
  );
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const complete = !!income && !!expense && data.taxes.every((t) => !!codes[t.key]);
  const changed =
    !data.saved ||
    income !== (data.incomeAccountId ?? '') ||
    expense !== (data.expenseAccountId ?? '') ||
    data.taxes.some((t) => codes[t.key] !== (t.taxCodeId ?? ''));

  return (
    <form
      className="mt-4 flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        save.mutate(
          { incomeAccountId: income, expenseAccountId: expense, taxCodes: codes },
          { onSuccess: () => setSaved(true), onError: (err) => setError(errorMessage(err)) },
        );
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Income account for price list items"
          htmlFor={`qb-income-${data.connectionId}`}
          hint={
            data.incomeAccounts.length ? undefined : 'QuickBooks has no active income account yet.'
          }
        >
          <Select
            id={`qb-income-${data.connectionId}`}
            value={income}
            disabled={save.isPending}
            onChange={(e) => {
              setIncome(e.target.value);
              setSaved(false);
            }}
          >
            <option value="">Choose an account</option>
            {data.incomeAccounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field
          label="Account for supplier bills"
          htmlFor={`qb-expense-${data.connectionId}`}
          hint={
            data.expenseAccounts.length
              ? 'Parts received on orders, before GST.'
              : 'QuickBooks has no cost of goods sold or expense account yet.'
          }
        >
          <Select
            id={`qb-expense-${data.connectionId}`}
            value={expense}
            disabled={save.isPending}
            onChange={(e) => {
              setExpense(e.target.value);
              setSaved(false);
            }}
          >
            <option value="">Choose an account</option>
            {data.expenseAccounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {data.taxes.map((t) => (
          <Field
            key={t.key}
            label={`QuickBooks tax code for ${t.label}`}
            htmlFor={`qb-tax-${data.connectionId}-${t.key}`}
          >
            <Select
              id={`qb-tax-${data.connectionId}-${t.key}`}
              value={codes[t.key] ?? ''}
              disabled={save.isPending}
              onChange={(e) => {
                setCodes({ ...codes, [t.key]: e.target.value });
                setSaved(false);
              }}
            >
              <option value="">Choose a tax code</option>
              {data.taxCodes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
        ))}
      </div>

      {error && <Alert>{error}</Alert>}
      {saved && !error && <Alert tone="success">Saved.</Alert>}
      <div>
        <Button type="submit" disabled={!complete || !changed || save.isPending}>
          {data.saved ? 'Save changes' : 'Confirm and save'}
        </Button>
      </div>
    </form>
  );
}
