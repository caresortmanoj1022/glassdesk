'use client';

import { changePasswordSchema } from '@glassdesk/shared';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, Card, CardBody, PageHeader } from '@/components/ui/card';
import { Field, Input } from '@/components/ui/input';
import { api, errorMessage } from '@/lib/api';

export default function AccountPage() {
  const [currentPassword, setCurrent] = useState('');
  const [newPassword, setNew] = useState('');
  const [message, setMessage] = useState<{ tone: 'danger' | 'success'; text: string } | null>(null);
  const change = useMutation({
    mutationFn: (body: object) => api.post('/auth/change-password', body),
    onSuccess: () => {
      setCurrent('');
      setNew('');
      setMessage({ tone: 'success', text: 'Password changed. Other devices have been signed out.' });
    },
    onError: (e) => setMessage({ tone: 'danger', text: errorMessage(e) }),
  });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = changePasswordSchema.safeParse({ currentPassword, newPassword });
    if (!parsed.success) return setMessage({ tone: 'danger', text: parsed.error.issues[0]?.message ?? 'Check the form' });
    change.mutate(parsed.data);
  };
  return (
    <>
      <PageHeader title="Change password" />
      <Card className="max-w-md">
        <CardBody>
          <form onSubmit={submit} className="flex flex-col gap-4">
            {message && <Alert tone={message.tone}>{message.text}</Alert>}
            <Field label="Current password" htmlFor="current">
              <Input id="current" type="password" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrent(e.target.value)} />
            </Field>
            <Field label="New password" htmlFor="new" hint="At least 10 characters">
              <Input id="new" type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNew(e.target.value)} />
            </Field>
            <Button type="submit" disabled={change.isPending}>
              Change password
            </Button>
          </form>
        </CardBody>
      </Card>
    </>
  );
}
