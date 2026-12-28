'use client';

import {
  QUICKBOOKS_ENVIRONMENT_LABELS,
  QUICKBOOKS_ENVIRONMENTS,
  type QuickBooksEnvironment,
  type QuickBooksStatusDto,
} from '@glassdesk/shared';
import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, Badge, Card } from '@/components/ui/card';
import { Field, Input } from '@/components/ui/input';
import { errorMessage } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useSetQuickBooksAppKeys } from './use-quickbooks';

/** The QuickBooks app keys from developer.intuit.com: entered here, or locked when the server sets them. */
export function AppKeysCard({ status }: { status: QuickBooksStatusDto }) {
  const keys = status.appKeys;
  const save = useSetQuickBooksAppKeys();
  const [clientId, setClientId] = useState(keys.source === 'settings' ? (keys.clientId ?? '') : '');
  const [secret, setSecret] = useState('');
  const [environment, setEnvironment] = useState<QuickBooksEnvironment>(keys.environment);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const connected = status.connections.length > 0;

  const changed =
    clientId.trim() !== (keys.clientId ?? '') || environment !== keys.environment || secret.trim() !== '';

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    save.mutate(
      { clientId: clientId.trim(), clientSecret: secret.trim(), environment },
      {
        onSuccess: () => {
          setSecret('');
          setSaved(true);
        },
        onError: (err) => setError(errorMessage(err)),
      },
    );
  }

  return (
    <Card className="p-5" data-testid="quickbooks-app-keys">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-semibold">QuickBooks app keys</h2>
        {status.configured ? <Badge tone="success">Set</Badge> : <Badge tone="warning">Not set</Badge>}
      </div>
      <p className="mt-1 text-sm text-muted">
        The keys of your app at developer.intuit.com. They let this system ask QuickBooks for access; each company
        still has to be connected below with its own QuickBooks sign-in.
      </p>

      {keys.source === 'server' ? (
        <div className="mt-4 flex flex-col gap-1 text-sm">
          <p>
            Client ID <span className="font-medium">{keys.clientId}</span> ·{' '}
            {QUICKBOOKS_ENVIRONMENT_LABELS[keys.environment]}
          </p>
          <p className="text-muted">These are set in the server&apos;s settings file, so they can&apos;t be changed here.</p>
        </div>
      ) : keys.missingEncryptionKey ? (
        <div className="mt-4">
          <Alert>
            The server needs its encryption key (QUICKBOOKS_TOKEN_KEY) before the keys can be saved here. Whoever runs
            the server adds it once.
          </Alert>
        </div>
      ) : (
        <form className="mt-4 flex flex-col gap-4" onSubmit={submit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Client ID"
              htmlFor="qb-client-id"
              hint={connected ? 'Disconnect QuickBooks first to use a different app.' : undefined}
            >
              <Input
                id="qb-client-id"
                value={clientId}
                autoComplete="off"
                spellCheck={false}
                disabled={connected || save.isPending}
                onChange={(e) => setClientId(e.target.value)}
              />
            </Field>
            <Field
              label="Client Secret"
              htmlFor="qb-client-secret"
              hint={keys.secretSet ? 'Saved. Leave empty to keep it; it is never shown again.' : 'Stored encrypted.'}
            >
              <Input
                id="qb-client-secret"
                type="password"
                value={secret}
                autoComplete="new-password"
                placeholder={keys.secretSet ? '••••••••••••' : ''}
                disabled={save.isPending}
                onChange={(e) => setSecret(e.target.value)}
              />
            </Field>
          </div>

          <div className="flex flex-col gap-2" role="radiogroup" aria-label="QuickBooks company type">
            <p className="text-sm font-medium">Which QuickBooks</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {QUICKBOOKS_ENVIRONMENTS.map((option) => {
                const checked = environment === option;
                const locked = connected || save.isPending;
                return (
                  <label
                    key={option}
                    className={cn(
                      'flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm',
                      checked ? 'border-primary bg-primary-soft' : 'border-border',
                      locked && 'cursor-not-allowed opacity-60',
                    )}
                  >
                    <input
                      type="radio"
                      name="quickbooks-environment"
                      className="size-4 accent-[var(--color-primary)]"
                      checked={checked}
                      disabled={locked}
                      onChange={() => setEnvironment(option)}
                    />
                    {QUICKBOOKS_ENVIRONMENT_LABELS[option]}
                  </label>
                );
              })}
            </div>
            <p className="text-sm text-muted">
              Use the sandbox to try things on Intuit&apos;s test company. Switch to production only for the real books,
              with the production keys.
            </p>
          </div>

          <RedirectUri value={keys.redirectUri} />

          {error && <Alert>{error}</Alert>}
          {saved && !changed && <Alert tone="success">Keys saved.</Alert>}
          <div>
            <Button type="submit" disabled={!changed || !clientId.trim() || save.isPending}>
              Save keys
            </Button>
          </div>
        </form>
      )}

      <details className="mt-4 text-sm">
        <summary className="min-h-11 cursor-pointer py-2.5 font-medium">Where to find these</summary>
        <ol className="ml-5 list-decimal space-y-1 text-muted">
          <li>Sign in at developer.intuit.com and open your app (or create one with the Accounting scope).</li>
          <li>Open Keys &amp; credentials (Development keys for the sandbox, Production keys for the real books).</li>
          <li>Copy the Client ID and Client Secret here.</li>
          <li>Add the redirect address shown above to the app&apos;s Redirect URIs.</li>
        </ol>
      </details>
    </Card>
  );
}

function RedirectUri({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Field label="Redirect URI" htmlFor="qb-redirect" hint="Add this address to your Intuit app's Redirect URIs.">
      <div className="flex gap-2">
        <Input id="qb-redirect" value={value} readOnly className="font-mono text-sm" onFocus={(e) => e.target.select()} />
        <Button
          type="button"
          variant="secondary"
          aria-label="Copy redirect URI"
          onClick={() => {
            void navigator.clipboard?.writeText(value).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            });
          }}
        >
          {copied ? <Check /> : <Copy />}
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </div>
    </Field>
  );
}
