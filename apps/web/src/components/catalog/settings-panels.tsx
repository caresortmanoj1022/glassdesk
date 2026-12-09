'use client';

import type { DisclaimerDto, PriceTierDto, TaxRateDto } from '@glassdesk/shared';
import { Pencil, Plus, RotateCcw, Star, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, Badge, Card, CardBody, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Checkbox, Field, Input } from '@/components/ui/input';
import { api, errorMessage } from '@/lib/api';
import { bpsToPercent, useCatalogMutation, useDisclaimers, usePriceLevels, useTaxRates } from './use-catalog';

// ───────────── Price levels

function LevelForm({ level, onDone }: { level?: PriceTierDto; onDone: () => void }) {
  const [code, setCode] = useState(level?.code ?? '');
  const [name, setName] = useState(level?.name ?? '');
  const [isDefault, setIsDefault] = useState(level?.isDefault ?? false);
  const save = useCatalogMutation((body: object) =>
    level ? api.patch(`/catalog/price-tiers/${level.id}`, body) : api.post('/catalog/price-tiers', body),
  );
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate({ code, name, ...(isDefault || !level ? { isDefault } : {}) }, { onSuccess: onDone });
      }}
    >
      {save.isError && <Alert>{errorMessage(save.error)}</Alert>}
      <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
        <Field label="Code" htmlFor="level-code" hint="e.g. FLEET">
          <Input id="level-code" value={code} onChange={(e) => setCode(e.target.value)} autoCapitalize="characters" />
        </Field>
        <Field label="Name" htmlFor="level-name">
          <Input id="level-name" value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
      </div>
      {!level?.isDefault && (
        <Checkbox
          label="Default level for new customers and walk-ins"
          checked={isDefault}
          onChange={(e) => setIsDefault(e.target.checked)}
        />
      )}
      <Button type="submit" disabled={save.isPending}>
        {save.isPending ? 'Saving…' : level ? 'Save changes' : 'Add price level'}
      </Button>
    </form>
  );
}

export function PriceLevelsPanel({ canManage }: { canManage: boolean }) {
  const [showDeleted, setShowDeleted] = useState(false);
  const levels = usePriceLevels(showDeleted);
  const [editing, setEditing] = useState<PriceTierDto | 'new' | null>(null);
  const remove = useCatalogMutation((id: string) => api.delete(`/catalog/price-tiers/${id}`));
  const restore = useCatalogMutation((id: string) => api.post(`/catalog/price-tiers/${id}/restore`));
  const err = remove.error ?? restore.error;

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-3">
        <div>
          <CardTitle>Price levels</CardTitle>
          <p className="text-sm text-muted">Each customer has one level. Items can have a different price for each level.</p>
        </div>
        {canManage && (
          <Button variant="secondary" onClick={() => setEditing('new')}>
            <Plus /> Add level
          </Button>
        )}
      </CardHeader>
      {err && (
        <div className="px-5 pt-4">
          <Alert>{errorMessage(err)}</Alert>
        </div>
      )}
      <div className="divide-y divide-border">
        {(levels.data ?? []).map((l) => (
          <div key={l.id} className="flex min-h-16 items-center gap-3 px-5 py-3" data-testid="price-level-row">
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2 font-medium">
                {l.name} <Badge>{l.code}</Badge>
                {l.isDefault && (
                  <Badge tone="primary">
                    <Star className="mr-1 size-3" /> Default
                  </Badge>
                )}
                {l.deletedAt && <Badge tone="danger">Deleted</Badge>}
              </p>
              <p className="text-sm text-muted">
                {l.customerCount} customer{l.customerCount === 1 ? '' : 's'}
              </p>
            </div>
            {canManage &&
              (l.deletedAt ? (
                <Button variant="ghost" onClick={() => restore.mutate(l.id)}>
                  <RotateCcw /> Restore
                </Button>
              ) : (
                <>
                  <Button variant="ghost" size="icon" aria-label={`Edit ${l.name}`} onClick={() => setEditing(l)}>
                    <Pencil />
                  </Button>
                  {!l.isDefault && (
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete ${l.name}`}
                      onClick={() => confirm(`Delete the ${l.name} price level?`) && remove.mutate(l.id)}
                    >
                      <Trash2 />
                    </Button>
                  )}
                </>
              ))}
          </div>
        ))}
      </div>
      {canManage && (
        <CardBody className="border-t border-border">
          <Checkbox label="Show deleted levels" checked={showDeleted} onChange={(e) => setShowDeleted(e.target.checked)} />
        </CardBody>
      )}
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        {editing && (
          <DialogContent title={editing === 'new' ? 'Add price level' : `Edit ${editing.name}`}>
            <LevelForm level={editing === 'new' ? undefined : editing} onDone={() => setEditing(null)} />
          </DialogContent>
        )}
      </Dialog>
    </Card>
  );
}

// ───────────── Tax rates

function TaxForm({ rate, onDone }: { rate?: TaxRateDto; onDone: () => void }) {
  const [code, setCode] = useState(rate?.code ?? '');
  const [name, setName] = useState(rate?.name ?? '');
  const [percent, setPercent] = useState(rate ? bpsToPercent(rate.rateBps) : '');
  const [error, setError] = useState<string | null>(null);
  const save = useCatalogMutation((body: object) => (rate ? api.patch(`/catalog/tax-rates/${rate.id}`, body) : api.post('/catalog/tax-rates', body)));
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        const m = /^(\d{1,3})(?:\.(\d{1,2}))?$/.exec(percent.trim());
        if (!m) return setError('Enter a percentage like 5 or 4.75');
        setError(null);
        const rateBps = Number(m[1]) * 100 + Number((m[2] ?? '').padEnd(2, '0'));
        save.mutate({ code, name, rateBps }, { onSuccess: onDone, onError: (err) => setError(errorMessage(err)) });
      }}
    >
      {error && <Alert>{error}</Alert>}
      {rate && rate.locationCount > 0 && (
        <p className="rounded-lg bg-warning-soft px-4 py-3 text-sm">
          A new rate applies to job lines added or edited from now on. Existing jobs and invoices keep the rate they were written with.
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Code" htmlFor="tax-code">
          <Input id="tax-code" value={code} onChange={(e) => setCode(e.target.value)} autoCapitalize="characters" />
        </Field>
        <Field label="Name" htmlFor="tax-name">
          <Input id="tax-name" value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Rate (%)" htmlFor="tax-rate">
          <Input id="tax-rate" inputMode="decimal" value={percent} onChange={(e) => setPercent(e.target.value)} />
        </Field>
      </div>
      <Button type="submit" disabled={save.isPending}>
        {save.isPending ? 'Saving…' : rate ? 'Save changes' : 'Add tax rate'}
      </Button>
    </form>
  );
}

// ───────────── Disclaimers

function DisclaimerForm({ disclaimer, onDone }: { disclaimer?: DisclaimerDto; onDone: () => void }) {
  const [name, setName] = useState(disclaimer?.name ?? '');
  const [body, setBody] = useState(disclaimer?.body ?? '');
  const save = useCatalogMutation((b: object) =>
    disclaimer ? api.patch(`/catalog/disclaimers/${disclaimer.id}`, b) : api.post('/catalog/disclaimers', b),
  );
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate({ name, body }, { onSuccess: onDone });
      }}
    >
      {save.isError && <Alert>{errorMessage(save.error)}</Alert>}
      <Field label="Name" htmlFor="disc-name" hint="Only staff see the name">
        <Input id="disc-name" value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
      <Field label="Text printed on the invoice" htmlFor="disc-body">
        <textarea
          id="disc-body"
          rows={6}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-base sm:text-sm"
        />
      </Field>
      <Button type="submit" disabled={save.isPending}>
        {save.isPending ? 'Saving…' : disclaimer ? 'Save changes' : 'Add disclaimer'}
      </Button>
    </form>
  );
}

export function TaxAndDisclaimersPanel({ canManage }: { canManage: boolean }) {
  const rates = useTaxRates();
  const disclaimers = useDisclaimers();
  const [editRate, setEditRate] = useState<TaxRateDto | 'new' | null>(null);
  const [editDisc, setEditDisc] = useState<DisclaimerDto | 'new' | null>(null);
  const removeDisc = useCatalogMutation((id: string) => api.delete(`/catalog/disclaimers/${id}`));

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3">
          <div>
            <CardTitle>Tax rates</CardTitle>
            <p className="text-sm text-muted">Each location charges its default rate. Set it under Settings → Locations.</p>
          </div>
          {canManage && (
            <Button variant="secondary" onClick={() => setEditRate('new')}>
              <Plus /> Add rate
            </Button>
          )}
        </CardHeader>
        <div className="divide-y divide-border">
          {(rates.data ?? []).map((r) => (
            <div key={r.id} className="flex min-h-16 items-center gap-3 px-5 py-3">
              <div className="flex-1">
                <p className="flex items-center gap-2 font-medium">
                  {r.name} <Badge>{r.code}</Badge>
                </p>
                <p className="text-sm text-muted">
                  {bpsToPercent(r.rateBps)}% · used by {r.locationCount} location{r.locationCount === 1 ? '' : 's'}
                </p>
              </div>
              {canManage && (
                <Button variant="ghost" size="icon" aria-label={`Edit ${r.name}`} onClick={() => setEditRate(r)}>
                  <Pencil />
                </Button>
              )}
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3">
          <div>
            <CardTitle>Invoice disclaimers</CardTitle>
            <p className="text-sm text-muted">Warranty and liability text printed at the bottom of invoices.</p>
          </div>
          {canManage && (
            <Button variant="secondary" onClick={() => setEditDisc('new')}>
              <Plus /> Add disclaimer
            </Button>
          )}
        </CardHeader>
        {removeDisc.isError && (
          <div className="px-5 pt-4">
            <Alert>{errorMessage(removeDisc.error)}</Alert>
          </div>
        )}
        <div className="divide-y divide-border">
          {(disclaimers.data ?? []).map((d) => (
            <div key={d.id} className="flex items-start gap-3 px-5 py-4">
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-medium">
                  {d.name}
                  {d.isBusinessDefault && <Badge tone="primary">Business default</Badge>}
                  <span className="text-sm font-normal text-muted">
                    {d.itemCount} item{d.itemCount === 1 ? '' : 's'}
                  </span>
                </p>
                <p className="mt-1 line-clamp-3 text-sm whitespace-pre-line text-muted">{d.body}</p>
              </div>
              {canManage && (
                <>
                  <Button variant="ghost" size="icon" aria-label={`Edit ${d.name}`} onClick={() => setEditDisc(d)}>
                    <Pencil />
                  </Button>
                  {!d.isBusinessDefault && (
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete ${d.name}`}
                      onClick={() => confirm(`Delete “${d.name}”?`) && removeDisc.mutate(d.id)}
                    >
                      <Trash2 />
                    </Button>
                  )}
                </>
              )}
            </div>
          ))}
          {disclaimers.isSuccess && disclaimers.data.length === 0 && <p className="px-5 py-8 text-center text-muted">No disclaimers yet.</p>}
        </div>
      </Card>

      <Dialog open={!!editRate} onOpenChange={(o) => !o && setEditRate(null)}>
        {editRate && (
          <DialogContent title={editRate === 'new' ? 'Add tax rate' : `Edit ${editRate.name}`}>
            <TaxForm rate={editRate === 'new' ? undefined : editRate} onDone={() => setEditRate(null)} />
          </DialogContent>
        )}
      </Dialog>
      <Dialog open={!!editDisc} onOpenChange={(o) => !o && setEditDisc(null)}>
        {editDisc && (
          <DialogContent title={editDisc === 'new' ? 'Add disclaimer' : `Edit ${editDisc.name}`} className="sm:max-w-2xl">
            <DisclaimerForm disclaimer={editDisc === 'new' ? undefined : editDisc} onDone={() => setEditDisc(null)} />
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
