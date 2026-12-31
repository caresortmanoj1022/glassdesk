'use client';

import { formatCents, formatDate, PAYMENT_METHOD_LABELS, vehicleLabel, type InvoiceStatus, type JobStatus, type PaymentDto, type VehicleDto } from '@glassdesk/shared';
import { ArrowLeft, CarFront, FileText, History, Mail, MapPin, Pencil, Phone, Plus, Trash2, Wallet } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { CustomerForm } from '@/components/customers/customer-form';
import { useCustomer, useCustomerHistory, useCustomerMutation } from '@/components/customers/use-customers';
import { VehicleForm } from '@/components/customers/vehicle-form';
import { ReceivePaymentDialog, type ReceiveMode } from '@/components/payments/receive-payment-dialog';
import { useCustomerPayments } from '@/components/payments/use-payments';
import { VoidPaymentDialog } from '@/components/payments/void-payment-dialog';
import { Button } from '@/components/ui/button';
import { Alert, Badge, Card, CardBody, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { api, errorMessage } from '@/lib/api';
import { useCan, useMe } from '@/lib/queries';

type Tone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';
const JOB_STATUS: Record<JobStatus, { label: string; tone: Tone }> = {
  QUOTE: { label: 'Quote', tone: 'warning' },
  SCHEDULED: { label: 'Scheduled', tone: 'primary' },
  IN_PROGRESS: { label: 'In progress', tone: 'primary' },
  COMPLETED: { label: 'Completed', tone: 'success' },
  INVOICED: { label: 'Invoiced', tone: 'success' },
  PAID: { label: 'Paid', tone: 'success' },
  CANCELLED: { label: 'Cancelled', tone: 'danger' },
};
const INVOICE_STATUS: Record<InvoiceStatus, { label: string; tone: Tone }> = {
  ISSUED: { label: 'Unpaid', tone: 'warning' },
  PARTIALLY_PAID: { label: 'Part paid', tone: 'warning' },
  PAID: { label: 'Paid', tone: 'success' },
  VOID: { label: 'Void', tone: 'neutral' },
};

/** Date-only values ("2026-11-01") are calendar dates, so they must not shift with the timezone. */
const day = (iso: string) => formatDate(iso);

function Stat({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="rounded-lg bg-surface-2 px-4 py-3">
      <p className="text-xs text-muted">{label}</p>
      <p className={strong ? 'text-xl font-semibold tabular-nums' : 'text-xl tabular-nums'}>{value}</p>
    </div>
  );
}

export default function CustomerPage() {
  const { id } = useParams<{ id: string }>();
  const me = useMe().data;
  const canWrite = useCan('customers.write');
  const canAudit = useCan('audit.read');
  const canWriteJobs = useCan('jobs.write');
  const customer = useCustomer(id);
  const history = useCustomerHistory(id);
  const [editing, setEditing] = useState(false);
  const [vehicle, setVehicle] = useState<VehicleDto | 'new' | null>(null);
  const canSeeMoney = useCan('invoices.read');
  const canTakePayments = useCan('payments.write');
  const payments = useCustomerPayments(id, canSeeMoney);
  const [receive, setReceive] = useState<ReceiveMode | null>(null);
  const [voidPayment, setVoidPayment] = useState<PaymentDto | null>(null);
  const credit = (payments.data?.items ?? []).reduce((s, p) => s + p.unappliedCents, 0);
  const toggle = useCustomerMutation((deleted: boolean) =>
    deleted ? api.post(`/customers/${id}/restore`) : api.delete(`/customers/${id}`),
  );
  const removeVehicle = useCustomerMutation((v: VehicleDto) => api.delete(`/customers/${id}/vehicles/${v.id}`));

  const back = (
    <Link href="/customers" className="mb-3 inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-fg">
      <ArrowLeft className="size-4" /> Customers
    </Link>
  );
  if (customer.isPending) {
    return (
      <>
        {back}
        <p className="text-muted">Loading…</p>
      </>
    );
  }
  if (customer.isError) {
    return (
      <>
        {back}
        <Alert>{errorMessage(customer.error)}</Alert>
      </>
    );
  }

  const c = customer.data;
  const h = history.data;
  const scope = me?.activeLocationId
    ? (me.locations.find((l) => l.id === me.activeLocationId)?.name ?? 'this location')
    : 'all locations';
  const address = [c.addressLine1, c.city, c.province, c.postalCode].filter(Boolean).join(', ');
  const contact = c.type === 'BUSINESS' ? [c.firstName, c.lastName].filter(Boolean).join(' ') : '';
  const editable = canWrite && !c.deletedAt;

  return (
    <>
      {back}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{c.displayName}</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge tone={c.type === 'BUSINESS' ? 'primary' : 'neutral'}>
              {c.type === 'BUSINESS' ? 'Business account' : 'Retail'}
            </Badge>
            {c.priceTier && <Badge>{c.priceTier.name} prices</Badge>}
            <Badge>{c.paymentTermsDays == null ? 'Due on receipt' : `Net ${c.paymentTermsDays} days`}</Badge>
            {c.poRequired && <Badge tone="warning">PO required</Badge>}
            {c.taxExempt && <Badge tone="warning">Tax exempt</Badge>}
            {c.deletedAt && <Badge tone="danger">Deleted</Badge>}
          </div>
        </div>
        {(canWrite || canAudit) && (
          <div className="flex flex-wrap gap-2">
            {canAudit && (
              <Button variant="ghost" asChild>
                <Link href={`/settings/audit?entityType=Customer&entityId=${c.id}`}>
                  <History /> Activity
                </Link>
              </Button>
            )}
            {canWrite && editable && (
              <Button variant="secondary" onClick={() => setEditing(true)}>
                <Pencil /> Edit
              </Button>
            )}
            {canWrite && (
              <Button
                variant={c.deletedAt ? 'secondary' : 'ghost'}
                onClick={() =>
                  (c.deletedAt || confirm(`Delete ${c.displayName}? Their jobs and invoices stay, and you can restore them later.`)) &&
                  toggle.mutate(!!c.deletedAt)
                }
                disabled={toggle.isPending}
              >
                {c.deletedAt ? 'Restore' : 'Delete'}
              </Button>
            )}
          </div>
        )}
      </div>
      {(toggle.isError || removeVehicle.isError) && <Alert>{errorMessage(toggle.error ?? removeVehicle.error)}</Alert>}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Contact</CardTitle>
            </CardHeader>
            <CardBody className="flex flex-col gap-1 text-sm">
              {contact && <p className="font-medium">{contact}</p>}
              {c.phone && (
                <a href={`tel:${c.phone}`} className="flex min-h-11 items-center gap-2 text-primary">
                  <Phone className="size-4" /> {c.phone}
                </a>
              )}
              {c.altPhone && (
                <a href={`tel:${c.altPhone}`} className="flex min-h-11 items-center gap-2 text-primary">
                  <Phone className="size-4" /> {c.altPhone}
                </a>
              )}
              {c.email && (
                <a href={`mailto:${c.email}`} className="flex min-h-11 items-center gap-2 break-all text-primary">
                  <Mail className="size-4 shrink-0" /> {c.email}
                </a>
              )}
              {address && (
                <p className="flex min-h-11 items-center gap-2">
                  <MapPin className="size-4 shrink-0 text-muted" /> {address}
                </p>
              )}
              {!c.phone && !c.altPhone && !c.email && !address && <p className="text-muted">No contact details yet.</p>}
              {c.gstNumber && <p className="text-muted">GST number {c.gstNumber}</p>}
              {c.taxExempt && c.taxExemptReason && <p className="text-muted">Exempt: {c.taxExemptReason}</p>}
              {c.notes && <p className="mt-2 rounded-lg bg-warning-soft px-3 py-2 whitespace-pre-wrap">{c.notes}</p>}
            </CardBody>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Vehicles</CardTitle>
              {editable && (
                <Button variant="secondary" size="sm" onClick={() => setVehicle('new')}>
                  <Plus /> Add
                </Button>
              )}
            </CardHeader>
            <ul className="divide-y divide-border">
              {c.vehicles.map((v) => (
                <li key={v.id} className="flex items-center gap-3 px-5 py-3 text-sm" data-testid="vehicle-row">
                  <CarFront className="size-5 shrink-0 text-muted" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">
                      {vehicleLabel(v)}
                      {v.colour && <span className="font-normal text-muted"> · {v.colour}</span>}
                    </p>
                    {v.vin && <p className="font-mono text-xs break-all">{v.vin}</p>}
                    {v.licensePlate && <p className="text-muted">Plate {v.licensePlate}</p>}
                    {v.notes && <p className="text-muted">{v.notes}</p>}
                  </div>
                  {editable && (
                    <>
                      <Button variant="ghost" size="icon" aria-label={`Edit ${vehicleLabel(v)}`} onClick={() => setVehicle(v)}>
                        <Pencil />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove ${vehicleLabel(v)}`}
                        onClick={() => confirm(`Remove the ${vehicleLabel(v)}? Past jobs keep it.`) && removeVehicle.mutate(v)}
                        disabled={removeVehicle.isPending}
                      >
                        <Trash2 />
                      </Button>
                    </>
                  )}
                </li>
              ))}
              {c.vehicles.length === 0 && <li className="px-5 py-4 text-sm text-muted">No vehicles saved.</li>}
            </ul>
          </Card>
        </div>

        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <CardHeader className="flex-row flex-wrap items-start justify-between gap-3">
              <div>
                <CardTitle>Account</CardTitle>
                <p className="text-sm text-muted">Figures for {scope}.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {canSeeMoney && (
                  <Button variant="secondary" size="sm" asChild>
                    <Link href={`/customers/${c.id}/statement`}>
                      <FileText /> Statement
                    </Link>
                  </Button>
                )}
                {canTakePayments && !c.deletedAt && (
                  <Button size="sm" onClick={() => setReceive({ kind: 'new' })}>
                    <Wallet /> Receive payment
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardBody className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="Jobs" value={h ? String(h.jobCount) : '–'} />
              {canSeeMoney && (
                <>
                  <Stat label="Invoiced" value={h ? formatCents(h.invoicedCents) : '–'} />
                  <Stat label="Paid" value={h ? formatCents(h.paidCents) : '–'} />
                  <Stat label="Balance owing" value={h ? formatCents(h.balanceCents) : '–'} strong />
                </>
              )}
              {credit > 0 && <Stat label="Credit on account" value={formatCents(credit)} />}
            </CardBody>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between gap-3">
              <CardTitle>Jobs</CardTitle>
              {canWriteJobs && !c.deletedAt && (
                <Button variant="secondary" size="sm" asChild>
                  <Link href={`/jobs/new?customer=${c.id}`}>
                    <Plus /> New job
                  </Link>
                </Button>
              )}
            </CardHeader>
            <ul className="divide-y divide-border text-sm">
              {h?.jobs.map((j) => (
                <li key={j.id}>
                  <Link href={`/jobs/${j.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 hover:bg-surface-2">
                  <span className="w-14 font-medium tabular-nums">#{j.number}</span>
                  <span className="min-w-40 flex-1">
                    {j.title}
                    <span className="block text-muted">
                      {[j.vehicle, day(j.scheduledStart ?? j.createdAt), !me?.activeLocationId && j.locationName]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </span>
                  <Badge tone={JOB_STATUS[j.status].tone}>{JOB_STATUS[j.status].label}</Badge>
                  <span className="w-24 text-right tabular-nums">{formatCents(j.totalCents)}</span>
                  </Link>
                </li>
              ))}
              {h && h.jobs.length === 0 && <li className="px-5 py-4 text-muted">No jobs at {scope}.</li>}
              {history.isPending && <li className="px-5 py-4 text-muted">Loading…</li>}
              {history.isError && <li className="px-5 py-4 text-danger">{errorMessage(history.error)}</li>}
              {h && h.jobCount > h.jobs.length && (
                <li className="px-5 py-3 text-muted">
                  Showing the latest {h.jobs.length} of {h.jobCount}.
                </li>
              )}
            </ul>
          </Card>

          {canSeeMoney && (
          <Card>
            <CardHeader>
              <CardTitle>Invoices</CardTitle>
            </CardHeader>
            <ul className="divide-y divide-border text-sm">
              {h?.invoices.map((i) => (
                <li key={i.id}>
                  <Link href={`/invoices/${i.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 hover:bg-surface-2">
                  <span className="w-14 font-medium tabular-nums">#{i.number}</span>
                  <span className="min-w-40 flex-1">
                    {day(i.issueDate)}
                    <span className="block text-muted">
                      {[`Job #${i.jobNumber}`, i.poNumber && `PO ${i.poNumber}`, `Due ${day(i.dueDate)}`]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </span>
                  <Badge tone={INVOICE_STATUS[i.status].tone}>{INVOICE_STATUS[i.status].label}</Badge>
                  <span className="w-24 text-right tabular-nums">
                    {formatCents(i.totalCents)}
                    {i.balanceCents > 0 && i.balanceCents !== i.totalCents && (
                      <span className="block text-xs text-muted">{formatCents(i.balanceCents)} owing</span>
                    )}
                  </span>
                  </Link>
                </li>
              ))}
              {h && h.invoices.length === 0 && <li className="px-5 py-4 text-muted">No invoices at {scope}.</li>}
            </ul>
          </Card>
          )}

          {canSeeMoney && (
            <Card>
              <CardHeader>
                <CardTitle>Payments</CardTitle>
              </CardHeader>
              <ul className="divide-y divide-border text-sm">
                {payments.data?.items.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3" data-testid="customer-payment">
                    <span className="min-w-40 flex-1">
                      <span className={p.voidedAt ? 'text-muted line-through' : 'font-medium'}>
                        {formatCents(p.amountCents)} by {PAYMENT_METHOD_LABELS[p.method].toLowerCase()}
                      </span>
                      <span className="block text-muted">
                        {[
                          day(p.receivedAt),
                          p.reference && `ref ${p.reference}`,
                          p.allocations.length > 0 && `paid ${p.allocations.map((a) => `#${a.invoiceNumber}`).join(', ')}`,
                          !me?.activeLocationId && p.locationCode,
                          p.voidedAt && `void: ${p.voidReason}`,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    </span>
                    {p.unappliedCents > 0 && <Badge tone="primary">{formatCents(p.unappliedCents)} credit</Badge>}
                    {canTakePayments && p.unappliedCents > 0 && (
                      <Button variant="secondary" size="sm" onClick={() => setReceive({ kind: 'apply', payment: p })}>
                        Use credit
                      </Button>
                    )}
                    {p.canVoid && (
                      <Button variant="ghost" size="sm" className="text-danger" onClick={() => setVoidPayment(p)}>
                        Void
                      </Button>
                    )}
                  </li>
                ))}
                {payments.isSuccess && payments.data.items.length === 0 && <li className="px-5 py-4 text-muted">No payments at {scope}.</li>}
                {payments.isError && <li className="px-5 py-4 text-danger">{errorMessage(payments.error)}</li>}
              </ul>
            </Card>
          )}
        </div>
      </div>
      {receive && <ReceivePaymentDialog customerId={c.id} customerName={c.displayName} mode={receive} onClose={() => setReceive(null)} />}
      {voidPayment && (
        <VoidPaymentDialog
          paymentId={voidPayment.id}
          amountCents={voidPayment.amountCents}
          invoiceCount={voidPayment.allocations.length}
          onClose={() => setVoidPayment(null)}
        />
      )}

      <Dialog open={editing} onOpenChange={setEditing}>
        {editing && (
          <DialogContent title={`Edit ${c.displayName}`} className="sm:max-w-2xl">
            <CustomerForm initial={c} onDone={() => setEditing(false)} />
          </DialogContent>
        )}
      </Dialog>
      <Dialog open={vehicle !== null} onOpenChange={(o) => !o && setVehicle(null)}>
        {vehicle !== null && (
          <DialogContent title={vehicle === 'new' ? 'Add vehicle' : `Edit ${vehicleLabel(vehicle)}`}>
            <VehicleForm customerId={id} initial={vehicle === 'new' ? undefined : vehicle} onDone={() => setVehicle(null)} />
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
