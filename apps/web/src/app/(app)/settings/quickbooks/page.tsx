'use client';

import {
  QUICKBOOKS_CALLBACK_ERRORS,
  QUICKBOOKS_MODE_LABELS,
  QUICKBOOKS_MODES,
  type QuickBooksCallbackError,
  type QuickBooksConnectionDto,
  type QuickBooksMode,
  type QuickBooksStatusDto,
} from '@glassdesk/shared';
import { ArrowLeft, Link2, Unlink } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import {
  useConnectQuickBooks,
  useDisconnectQuickBooks,
  useCreateShopLocation,
  useMapShop,
  useQuickBooks,
  useQuickBooksLocations,
  useSetQuickBooksMode,
} from '@/components/quickbooks/use-quickbooks';
import { AccountingCard } from '@/components/quickbooks/accounting';
import { AppKeysCard } from '@/components/quickbooks/app-keys';
import { SendingCard, SyncLog } from '@/components/quickbooks/sending';
import { when } from '@/components/stock/count-status';
import { Button } from '@/components/ui/button';
import { Alert, Badge, Card, PageHeader } from '@/components/ui/card';
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog';
import { Select } from '@/components/ui/input';
import { errorMessage } from '@/lib/api';
import { cn } from '@/lib/utils';

const MODE_HINTS: Record<QuickBooksMode, string> = {
  ONE_COMPANY:
    'Both shops share one set of books. Each invoice, payment and bill is tagged with its shop, so QuickBooks can report on each one. Tagging needs Location tracking (QuickBooks Plus or Advanced).',
  PER_LOCATION:
    'Each shop has its own QuickBooks company and its own sign-in. A customer who buys at both shops appears in both companies.',
};

export default function QuickBooksPage() {
  return (
    <Suspense>
      <QuickBooksSettings />
    </Suspense>
  );
}

function QuickBooksSettings() {
  const status = useQuickBooks();
  const params = useSearchParams();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  // The API sends the browser back here with ?connected=1 or ?error=<code>.
  const errorCode = params.get('error') as QuickBooksCallbackError | null;
  const returned = params.get('connected')
    ? { tone: 'success' as const, text: 'QuickBooks is connected.' }
    : errorCode
      ? { tone: 'danger' as const, text: QUICKBOOKS_CALLBACK_ERRORS[errorCode] ?? QUICKBOOKS_CALLBACK_ERRORS.failed }
      : null;
  const clearReturn = () => router.replace('/settings/quickbooks');

  const data = status.data;
  return (
    <>
      <Link href="/settings" className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm text-muted">
        <ArrowLeft className="size-4" /> Settings
      </Link>
      <PageHeader
        title="QuickBooks"
        description="Customers, price list items, invoices, payments and supplier bills are sent to QuickBooks Online. Stock stays here; QuickBooks only gets the accounting."
        actions={data?.environment === 'sandbox' ? <Badge tone="warning">Test company (sandbox)</Badge> : undefined}
      />

      <div className="flex flex-col gap-4">
        {returned && (
          <div className="flex items-start gap-2">
            <div className="flex-1">
              <Alert tone={returned.tone}>{returned.text}</Alert>
            </div>
            <Button variant="ghost" onClick={clearReturn}>
              Dismiss
            </Button>
          </div>
        )}
        {error && <Alert>{error}</Alert>}
        {status.isError && <Alert>{errorMessage(status.error)}</Alert>}
        {status.isPending && <Card className="h-40 animate-pulse" />}

        {/* Keys first until they are set; after that they sit at the bottom, out of the way. */}
        {data && !data.configured && <AppKeysCard status={data} />}

        {data && (
          <>
            <ModeCard status={data} onError={setError} />
            {data.mode === 'ONE_COMPANY' ? (
              <OneCompany status={data} onError={setError} />
            ) : (
              <PerShop status={data} onError={setError} />
            )}
            {data.connections
              .filter((c) => c.status === 'CONNECTED')
              .map((c) => (
                <AccountingCard
                  key={c.id}
                  connection={c}
                  shopName={c.locationId ? data.shops.find((s) => s.id === c.locationId)?.name : undefined}
                />
              ))}
            {data.connections.length > 0 && (
              <>
                <SendingCard status={data} onError={setError} />
                <SyncLog status={data} />
              </>
            )}
            {data.configured && <AppKeysCard status={data} />}
          </>
        )}
      </div>
    </>
  );
}

function ModeCard({ status, onError }: { status: QuickBooksStatusDto; onError: (e: string | null) => void }) {
  const setMode = useSetQuickBooksMode();
  const locked = status.connections.length > 0;
  // Show the choice at once; it falls back if the server refuses it.
  const [choice, setChoice] = useState<QuickBooksMode | null>(null);
  const shown = choice ?? status.mode;
  return (
    <Card className="p-5">
      <h2 className="font-semibold">How your shops use QuickBooks</h2>
      {locked && <p className="mt-1 text-sm text-muted">Disconnect QuickBooks first to change this.</p>}
      <div className="mt-3 flex flex-col gap-2" role="radiogroup" aria-label="How your shops use QuickBooks">
        {QUICKBOOKS_MODES.map((mode) => {
          const checked = shown === mode;
          return (
            <label
              key={mode}
              className={cn(
                'flex min-h-11 cursor-pointer gap-3 rounded-lg border p-3',
                checked ? 'border-primary bg-primary-soft' : 'border-border',
                (locked || setMode.isPending) && 'cursor-not-allowed opacity-60',
              )}
            >
              <input
                type="radio"
                name="quickbooks-mode"
                className="mt-1 size-4 accent-[var(--color-primary)]"
                checked={checked}
                disabled={locked || setMode.isPending}
                onChange={() => {
                  onError(null);
                  setChoice(mode);
                  setMode.mutate(mode, {
                    onError: (e) => onError(errorMessage(e)),
                    onSettled: () => setChoice(null),
                  });
                }}
              />
              <span>
                <span className="block font-medium">{QUICKBOOKS_MODE_LABELS[mode]}</span>
                <span className="block text-sm text-muted">{MODE_HINTS[mode]}</span>
              </span>
            </label>
          );
        })}
      </div>
    </Card>
  );
}

function OneCompany({ status, onError }: { status: QuickBooksStatusDto; onError: (e: string | null) => void }) {
  const connection = status.connections.find((c) => c.locationId === null) ?? null;
  const connected = connection?.status === 'CONNECTED';
  const options = useQuickBooksLocations(connected);
  const mapShop = useMapShop();
  const createLocation = useCreateShopLocation();
  const busy = mapShop.isPending || createLocation.isPending;
  return (
    <>
      <Card className="p-5">
        <h2 className="mb-3 font-semibold">Company</h2>
        <ConnectionRow connection={connection} locationId={null} configured={status.configured} onError={onError} />
      </Card>
      {connected && (
        <Card className="p-5">
          <h2 className="font-semibold">Tag each shop</h2>
          <p className="mt-1 text-sm text-muted">
            Pick the QuickBooks Location each shop&apos;s records carry, or create it in QuickBooks from here under the
            shop&apos;s name. Location tracking needs to be on in QuickBooks (Account and settings, Advanced, Categories,
            Track locations).
          </p>
          {options.isError && (
            <div className="mt-3">
              <Alert>{errorMessage(options.error)}</Alert>
            </div>
          )}
          <div className="mt-3 divide-y divide-border">
            {status.shops.map((shop) => (
              <div key={shop.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <label htmlFor={`qb-shop-${shop.id}`} className="font-medium">
                  {shop.name}
                </label>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  {!shop.quickbooksLocationId && (
                    <Button
                      variant="secondary"
                      disabled={!options.data || busy}
                      onClick={() => {
                        onError(null);
                        createLocation.mutate(shop.id, { onError: (err) => onError(`${shop.name}: ${errorMessage(err)}`) });
                      }}
                    >
                      {createLocation.isPending && createLocation.variables === shop.id ? 'Creating…' : 'Create in QuickBooks'}
                    </Button>
                  )}
                  <Select
                    id={`qb-shop-${shop.id}`}
                    className="sm:w-72"
                    value={shop.quickbooksLocationId ?? ''}
                    disabled={!options.data || busy}
                    onChange={(e) => {
                      onError(null);
                      mapShop.mutate(
                        { id: shop.id, quickbooksLocationId: e.target.value || null },
                        { onError: (err) => onError(`${shop.name}: ${errorMessage(err)}`) },
                      );
                    }}
                  >
                    <option value="">Not tagged</option>
                    {/* Keep the saved one visible even if it was made inactive in QuickBooks. */}
                    {shop.quickbooksLocationId && !options.data?.some((o) => o.id === shop.quickbooksLocationId) && (
                      <option value={shop.quickbooksLocationId}>{shop.quickbooksLocationName ?? 'Saved location'}</option>
                    )}
                    {options.data?.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
            ))}
          </div>
          {options.data?.length === 0 && (
            <p className="mt-2 text-sm text-muted">This QuickBooks company has no Locations yet. Use Create in QuickBooks next to each shop.</p>
          )}
        </Card>
      )}
    </>
  );
}

function PerShop({ status, onError }: { status: QuickBooksStatusDto; onError: (e: string | null) => void }) {
  return (
    <Card className="divide-y divide-border">
      {status.shops.map((shop) => (
        <div key={shop.id} className="p-5">
          <h2 className="mb-3 font-semibold">{shop.name}</h2>
          <ConnectionRow
            connection={status.connections.find((c) => c.locationId === shop.id) ?? null}
            locationId={shop.id}
            configured={status.configured}
            onError={onError}
          />
        </div>
      ))}
    </Card>
  );
}

function ConnectionRow({
  connection,
  locationId,
  configured,
  onError,
}: {
  connection: QuickBooksConnectionDto | null;
  locationId: string | null;
  configured: boolean;
  onError: (e: string | null) => void;
}) {
  const connect = useConnectQuickBooks();
  const start = () => {
    onError(null);
    connect.mutate(locationId, { onError: (e) => onError(errorMessage(e)) });
  };
  // Stays busy after success: the browser is on its way to Intuit.
  const busy = connect.isPending || connect.isSuccess;

  if (!connection) {
    return (
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">
          {configured ? 'Not connected.' : 'Not connected. Connecting is off until the QuickBooks app keys are added.'}
        </p>
        <Button onClick={start} disabled={!configured || busy}>
          <Link2 /> {busy ? 'Opening QuickBooks…' : 'Connect QuickBooks'}
        </Button>
      </div>
    );
  }
  const needsReconnect = connection.status === 'NEEDS_RECONNECT';
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2 font-medium">
          {connection.companyName ?? `Company ${connection.realmId}`}
          {needsReconnect ? <Badge tone="warning">Needs connecting again</Badge> : <Badge tone="success">Connected</Badge>}
        </p>
        <p className="text-sm text-muted">
          Connected {when(connection.connectedAt)}
          {connection.connectedByName ? ` by ${connection.connectedByName}` : ''}
        </p>
        {needsReconnect && (
          <p className="mt-1 text-sm text-muted">
            QuickBooks stopped accepting the sign-in (it can expire, or access was removed in QuickBooks). Connect again
            to carry on.
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {needsReconnect && (
          <Button onClick={start} disabled={!configured || busy}>
            <Link2 /> {busy ? 'Opening QuickBooks…' : 'Connect again'}
          </Button>
        )}
        <DisconnectButton connection={connection} onError={onError} />
      </div>
    </div>
  );
}

function DisconnectButton({
  connection,
  onError,
}: {
  connection: QuickBooksConnectionDto;
  onError: (e: string | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const disconnect = useDisconnectQuickBooks();
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        <Unlink /> Disconnect
      </Button>
      <DialogContent
        title="Disconnect QuickBooks?"
        description={`Nothing more will be sent to ${connection.companyName ?? 'this company'}. What is already in QuickBooks stays there. You can connect again later.`}
      >
        <div className="mt-4 flex justify-end gap-2">
          <DialogClose asChild>
            <Button variant="secondary">Keep connected</Button>
          </DialogClose>
          <Button
            variant="danger"
            disabled={disconnect.isPending}
            onClick={() => {
              onError(null);
              disconnect.mutate(connection.id, {
                onSuccess: () => setOpen(false),
                onError: (e) => {
                  setOpen(false);
                  onError(errorMessage(e));
                },
              });
            }}
          >
            Disconnect
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
