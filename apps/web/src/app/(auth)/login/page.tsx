'use client';

import { APP_CONFIG, loginSchema } from '@glassdesk/shared';
import { useMutation } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { BrandMark } from '@/components/layout/app-shell';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/card';
import { Field, Input } from '@/components/ui/input';
import { api, errorMessage } from '@/lib/api';

function safeNext(next: string | null): string {
  return next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/login') ? next : '/dashboard';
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
      <section className="flex flex-col justify-between gap-6 bg-ink px-6 py-8 text-white lg:px-12 lg:py-12">
        <div className="flex items-center gap-3">
          <BrandMark className="size-11 text-xl" />
          <span className="text-2xl font-bold tracking-tight">{APP_CONFIG.name}</span>
        </div>
        <p className="hidden max-w-xs text-3xl leading-tight font-semibold lg:block">
          Every job, every pane, every location <span className="text-accent">in one place.</span>
        </p>
        <span />
      </section>
      <section className="flex items-start justify-center px-4 py-10 lg:items-center">
        <div className="w-full max-w-sm">
          <h1 className="mb-1 text-2xl font-bold tracking-tight">Sign in</h1>
          <p className="mb-6 text-sm text-muted">Use your work email. Shared shop iPads sign in with the device account.</p>
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
