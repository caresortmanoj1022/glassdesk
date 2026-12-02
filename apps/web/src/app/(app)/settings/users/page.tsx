'use client';

import {
  MANAGER_MANAGEABLE_ROLES,
  PIN_ROLES,
  ROLE_LABELS,
  ROLES,
  userCreateSchema,
  userUpdateSchema,
  type LocationSummary,
  type Role,
  type UserDto,
} from '@glassdesk/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, Badge, Card, PageHeader } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Checkbox, Field, Input, Select } from '@/components/ui/input';
import { api, errorMessage } from '@/lib/api';
import { useCan, useMe, useUsers } from '@/lib/queries';
import { formatDateTime } from '@/lib/utils';

function useInvalidateUsers() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: ['users'] });
}

function issues(e: { issues: { path: (string | number)[]; message: string }[] }): string {
  return e.issues.map((i) => i.message).join('. ');
}

function LocationPicker({ locations, value, onChange, single }: { locations: LocationSummary[]; value: string[]; onChange: (v: string[]) => void; single?: boolean }) {
  return (
    <fieldset className="flex flex-col">
      <legend className="mb-1 text-sm font-medium">Locations</legend>
      {locations.map((l) => (
        <Checkbox
          key={l.id}
          label={l.name}
          checked={value.includes(l.id)}
          onChange={(e) =>
            onChange(single ? (e.target.checked ? [l.id] : []) : e.target.checked ? [...value, l.id] : value.filter((v) => v !== l.id))
          }
        />
      ))}
    </fieldset>
  );
}

function CreateUser({ roles, locations, onDone }: { roles: Role[]; locations: LocationSummary[]; onDone: () => void }) {
  const invalidate = useInvalidateUsers();
  const [f, setF] = useState({ name: '', email: '', role: roles[roles.length > 1 ? roles.indexOf('TECHNICIAN') : 0] ?? roles[0]!, password: '', pin: '' });
  const [locationIds, setLocationIds] = useState<string[]>(locations.length === 1 ? [locations[0]!.id] : []);
  const [error, setError] = useState<string | null>(null);
  const create = useMutation({
    mutationFn: (body: object) => api.post('/users', body),
    onSuccess: async () => {
      await invalidate();
      onDone();
    },
    onError: (e) => setError(errorMessage(e)),
  });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = userCreateSchema.safeParse({ ...f, pin: f.pin || undefined, locationIds });
    if (!parsed.success) return setError(issues(parsed.error));
    create.mutate(parsed.data);
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      {error && <Alert>{error}</Alert>}
      <Field label="Name" htmlFor="name">
        <Input id="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      </Field>
      <Field label="Email" htmlFor="email">
        <Input id="email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
      </Field>
      <Field label="Role" htmlFor="role">
        <Select id="role" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value as Role })}>
          {roles.map((r) => (
            <option key={r} value={r}>
              {ROLE_LABELS[r]}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Temporary password" htmlFor="password" hint="At least 10 characters. Ask them to change it after signing in.">
        <Input id="password" type="password" autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
      </Field>
      {f.role !== 'OWNER' && <LocationPicker locations={locations} value={locationIds} onChange={setLocationIds} single={f.role === 'SHARED_DEVICE'} />}
      {PIN_ROLES.includes(f.role) && (
        <Field label="iPad PIN (optional)" htmlFor="pin" hint="4 to 6 digits, used to unlock the shared shop iPad.">
          <Input id="pin" inputMode="numeric" maxLength={6} value={f.pin} onChange={(e) => setF({ ...f, pin: e.target.value.replace(/\D/g, '') })} />
        </Field>
      )}
      <Button type="submit" disabled={create.isPending}>
        {create.isPending ? 'Creating…' : 'Create user'}
      </Button>
    </form>
  );
}

function EditUser({ user, roles, locations, isSelf, onDone }: { user: UserDto; roles: Role[]; locations: LocationSummary[]; isSelf: boolean; onDone: () => void }) {
  const invalidate = useInvalidateUsers();
  const [f, setF] = useState({ name: user.name, email: user.email, role: user.role, isActive: user.isActive });
  const [locationIds, setLocationIds] = useState(user.locationIds);
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [message, setMessage] = useState<{ tone: 'danger' | 'success'; text: string } | null>(null);
  const run = useMutation({
    mutationFn: async (fn: () => Promise<unknown>) => fn(),
    onSuccess: async () => {
      await invalidate();
      setMessage({ tone: 'success', text: 'Saved' });
    },
    onError: (e) => setMessage({ tone: 'danger', text: errorMessage(e) }),
  });

  const saveDetails = () => {
    const parsed = userUpdateSchema.safeParse(f);
    if (!parsed.success) return setMessage({ tone: 'danger', text: issues(parsed.error) });
    run.mutate(() => api.patch(`/users/${user.id}`, parsed.data));
  };
  const roleOptions = roles.includes(user.role) ? roles : [user.role, ...roles];

  return (
    <div className="flex flex-col gap-6">
      {message && <Alert tone={message.tone}>{message.text}</Alert>}
      <section className="flex flex-col gap-4">
        <Field label="Name" htmlFor="name">
          <Input id="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        </Field>
        <Field label="Email" htmlFor="email">
          <Input id="email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        </Field>
        <Field label="Role" htmlFor="role">
          <Select id="role" value={f.role} disabled={isSelf} onChange={(e) => setF({ ...f, role: e.target.value as Role })}>
            {roleOptions.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r]}
              </option>
            ))}
          </Select>
        </Field>
        <Checkbox label="Active (can sign in)" checked={f.isActive} disabled={isSelf} onChange={(e) => setF({ ...f, isActive: e.target.checked })} />
        <Button onClick={saveDetails} disabled={run.isPending}>
          Save details
        </Button>
      </section>

      {user.role !== 'OWNER' && (
        <section className="flex flex-col gap-3 border-t border-border pt-5">
          <LocationPicker locations={locations} value={locationIds} onChange={setLocationIds} single={user.role === 'SHARED_DEVICE'} />
          <Button variant="secondary" onClick={() => run.mutate(() => api.put(`/users/${user.id}/locations`, { locationIds }))} disabled={run.isPending}>
            Save locations
          </Button>
        </section>
      )}

      <section className="flex flex-col gap-3 border-t border-border pt-5">
        <Field label="New password" htmlFor="newPassword" hint="Signs them out of every device.">
          <Input id="newPassword" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <Button variant="secondary" disabled={password.length < 10 || run.isPending} onClick={() => run.mutate(() => api.post(`/users/${user.id}/reset-password`, { newPassword: password }))}>
          Reset password
        </Button>
      </section>

      {PIN_ROLES.includes(user.role) && (
        <section className="flex flex-col gap-3 border-t border-border pt-5">
          <Field label={user.hasPin ? 'Change iPad PIN' : 'Set iPad PIN'} htmlFor="pin">
            <Input id="pin" inputMode="numeric" maxLength={6} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} />
          </Field>
          <div className="flex gap-2">
            <Button variant="secondary" className="flex-1" disabled={pin.length < 4 || run.isPending} onClick={() => run.mutate(() => api.put(`/users/${user.id}/pin`, { pin }))}>
              Save PIN
            </Button>
            {user.hasPin && (
              <Button variant="ghost" onClick={() => run.mutate(() => api.put(`/users/${user.id}/pin`, { pin: null }))}>
                Remove PIN
              </Button>
            )}
          </div>
        </section>
      )}

      {!isSelf && (
        <section className="border-t border-border pt-5">
          <Button
            variant="danger"
            className="w-full"
            disabled={run.isPending}
            onClick={() => {
              if (window.confirm(`Delete ${user.name}? They will be signed out. You can restore them later.`)) {
                run.mutate(async () => {
                  await api.delete(`/users/${user.id}`);
                  onDone();
                });
              }
            }}
          >
            Delete user
          </Button>
        </section>
      )}
    </div>
  );
}

export default function UsersPage() {
  const me = useMe().data;
  const canManage = useCan('users.manage');
  const [showDeleted, setShowDeleted] = useState(false);
  const users = useUsers(showDeleted);
  const [dialog, setDialog] = useState<'new' | UserDto | null>(null);
  const invalidate = useInvalidateUsers();
  const restore = useMutation({ mutationFn: (id: string) => api.post(`/users/${id}/restore`), onSuccess: invalidate });
  if (!me) return null;

  const roles: Role[] = me.effectiveRole === 'OWNER' ? [...ROLES] : [...MANAGER_MANAGEABLE_ROLES];
  const locationName = new Map(me.locations.map((l) => [l.id, l.name]));
  const canEdit = (u: UserDto) => canManage && !u.deletedAt && roles.includes(u.role);

  return (
    <>
      <PageHeader
        title="Users"
        description={me.effectiveRole === 'OWNER' ? 'Everyone with access to the system.' : 'Staff at your locations.'}
        actions={
          canManage && (
            <Button onClick={() => setDialog('new')}>
              <Plus /> Add user
            </Button>
          )
        }
      />
      {canManage && <Checkbox label="Show deleted" checked={showDeleted} onChange={(e) => setShowDeleted(e.target.checked)} className="mb-2" />}
      {restore.isError && <Alert>{errorMessage(restore.error)}</Alert>}
      <Card className="divide-y divide-border">
        {users.data?.map((u) => (
          <div key={u.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center" data-testid="user-row">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{u.name}</span>
                <Badge tone={u.role === 'OWNER' ? 'primary' : 'neutral'}>{ROLE_LABELS[u.role]}</Badge>
                {!u.isActive && <Badge tone="warning">Inactive</Badge>}
                {u.lockedUntil && <Badge tone="danger">Locked</Badge>}
                {u.deletedAt && <Badge tone="danger">Deleted</Badge>}
                {u.hasPin && <Badge>PIN</Badge>}
              </div>
              <p className="truncate text-sm text-muted">
                {u.email} ·{' '}
                {u.role === 'OWNER' ? 'All locations' : u.locationIds.map((id) => locationName.get(id) ?? 'Other').join(', ') || 'No location'}
                {' · Last sign-in '}
                {formatDateTime(u.lastLoginAt)}
              </p>
            </div>
            {canEdit(u) && (
              <Button variant="secondary" onClick={() => setDialog(u)}>
                Edit
              </Button>
            )}
            {canManage && u.deletedAt && roles.includes(u.role) && (
              <Button variant="secondary" onClick={() => restore.mutate(u.id)}>
                Restore
              </Button>
            )}
          </div>
        ))}
        {users.isPending && <p className="px-5 py-4 text-muted">Loading…</p>}
      </Card>
      <Dialog open={dialog !== null} onOpenChange={(o) => !o && setDialog(null)}>
        {dialog === 'new' && (
          <DialogContent title="Add user">
            <CreateUser roles={roles} locations={me.locations} onDone={() => setDialog(null)} />
          </DialogContent>
        )}
        {dialog && dialog !== 'new' && (
          <DialogContent title={dialog.name} description={dialog.email}>
            <EditUser
              user={dialog}
              roles={roles}
              locations={me.locations}
              isSelf={dialog.id === me.user.id || dialog.id === me.actingUser?.id}
              onDone={() => setDialog(null)}
            />
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
