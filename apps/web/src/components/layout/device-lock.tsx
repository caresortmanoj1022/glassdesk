'use client';

import { APP_CONFIG, type DeviceUserOption, type MeResponse } from '@glassdesk/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Delete } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/card';
import { api, errorMessage } from '@/lib/api';
import { useDeviceUsers, useLogout } from '@/lib/queries';

/** Shared iPad: pick your name, enter your PIN. Big targets, no keyboard. */
export function DeviceLock({ me }: { me: MeResponse }) {
  const qc = useQueryClient();
  const users = useDeviceUsers(true);
  const logout = useLogout();
  const [person, setPerson] = useState<DeviceUserOption | null>(null);
  const [pin, setPin] = useState('');
  const unlock = useMutation({
    mutationFn: (p: string) => api.post('/auth/device/unlock', { userId: person!.id, pin: p }),
    onSuccess: async () => {
      await qc.invalidateQueries();
    },
    onError: () => setPin(''),
  });

  const press = (digit: string) => {
    if (unlock.isPending) return;
    const next = (pin + digit).slice(0, 6);
    setPin(next);
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-ink px-4 py-10 text-white">
      <p className="text-sm text-ink-fg">{APP_CONFIG.name} · {me.locations[0]?.name ?? me.user.name}</p>
      {!person ? (
        <>
          <h1 className="mt-2 mb-8 text-3xl font-semibold">Who&apos;s working?</h1>
          <div className="grid w-full max-w-2xl grid-cols-2 gap-4 sm:grid-cols-3">
            {users.data?.map((u) => (
              <button
                key={u.id}
                onClick={() => setPerson(u)}
                className="flex h-28 flex-col items-center justify-center rounded-2xl bg-ink-raised text-lg font-medium hover:brightness-110"
              >
                {u.name}
              </button>
            ))}
          </div>
          {users.isPending && <p className="text-ink-fg">Loading…</p>}
          {users.isError && (
            <p className="text-ink-fg">
              Could not load the staff list.{' '}
              <button className="h-11 underline" onClick={() => users.refetch()}>
                Try again
              </button>
            </p>
          )}
          {users.data?.length === 0 && (
            <p className="text-ink-fg">No one at this location has a PIN yet. A manager can set one under Settings → Users.</p>
          )}
          <button className="mt-10 h-11 px-4 text-sm text-ink-fg underline" onClick={() => logout.mutate()}>
            Sign this device out
          </button>
        </>
      ) : (
        <div className="flex w-full max-w-xs flex-col items-center">
          <h1 className="mt-2 text-2xl font-semibold">{person.name}</h1>
          <p className="mb-6 text-ink-fg">Enter your PIN</p>
          <div className="mb-6 flex h-6 gap-3" aria-label={`${pin.length} digits entered`}>
            {Array.from({ length: Math.max(4, pin.length) }).map((_, i) => (
              <span key={i} className={`size-4 rounded-full ${i < pin.length ? 'bg-white' : 'border-2 border-ink-fg'}`} />
            ))}
          </div>
          {unlock.isError && (
            <div className="mb-4 w-full">
              <Alert>{errorMessage(unlock.error)}</Alert>
            </div>
          )}
          <div className="grid w-full grid-cols-3 gap-3">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
              <button key={d} onClick={() => press(d)} className="h-18 rounded-2xl bg-ink-raised text-2xl font-medium hover:brightness-110">
                {d}
              </button>
            ))}
            <button onClick={() => { setPerson(null); setPin(''); unlock.reset(); }} className="flex h-18 items-center justify-center rounded-2xl" aria-label="Back">
              <ArrowLeft className="size-6" />
            </button>
            <button onClick={() => press('0')} className="h-18 rounded-2xl bg-ink-raised text-2xl font-medium hover:brightness-110">
              0
            </button>
            <button onClick={() => setPin(pin.slice(0, -1))} className="flex h-18 items-center justify-center rounded-2xl" aria-label="Delete digit">
              <Delete className="size-6" />
            </button>
          </div>
          <Button
            size="lg"
            className="mt-6 w-full"
            disabled={pin.length < 4 || unlock.isPending}
            onClick={() => unlock.mutate(pin)}
          >
            {unlock.isPending ? 'Checking…' : 'Unlock'}
          </Button>
        </div>
      )}
    </div>
  );
}
