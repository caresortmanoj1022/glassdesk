'use client';

import { APP_CONFIG, loginSchema } from '@glassdesk/shared';
import { useMutation } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { ClientLogo } from '@/components/layout/app-shell';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/card';
import { Field, Input } from '@/components/ui/input';
import { api, errorMessage } from '@/lib/api';

/** Only a page of this app: browsers read "//x" and "/\x" as another website. */
function safeNext(next: string | null): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.includes('\\') || next.startsWith('/login')) return '/dashboard';
  return next;
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const login = useMutation({
    mutationFn: (body: { email: string; password: string }) => api.post('/auth/login', body),
    onSuccess: () => {
      router.replace(safeNext(params.get('next')));
      router.refresh();
    },
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message ?? 'Check your details');
      return;
    }
    setFieldError(null);
    login.mutate(parsed.data);
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      {(fieldError || login.isError) && <Alert>{fieldError ?? errorMessage(login.error)}</Alert>}
      <Field label="Email" htmlFor="email">
        <Input id="email" type="email" autoComplete="username" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
      </Field>
      <Field label="Password" htmlFor="password">
        <Input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </Field>
      <Button type="submit" size="lg" disabled={login.isPending} className="mt-2">
        {login.isPending ? 'Signing in…' : 'Sign in'}
      </Button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[2fr_3fr]">
      <section className="flex flex-col justify-center gap-10 border-b border-border bg-surface px-6 py-8 lg:border-r lg:border-b-0 lg:px-12">
        <ClientLogo className="mx-auto w-full max-w-64 lg:mx-0 lg:max-w-sm" />
        <p className="hidden max-w-sm text-3xl leading-tight font-semibold text-fg lg:block">
          Every job, every pane, every location <span className="text-primary">in one place.</span>
        </p>
        <div className="hidden h-1 w-24 rounded bg-accent lg:block" />
      </section>
      <section className="flex items-start justify-center px-4 py-10 lg:items-center">
        <div className="w-full max-w-sm">
          <h1 className="mb-1 text-2xl font-bold tracking-tight">Sign in to {APP_CONFIG.name}</h1>
          <p className="mb-6 text-sm text-muted">Use your work email. Shared shop iPads sign in with the device account.</p>
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
