/* global document, window -- the overlay and caption code runs inside the recorded page. */
/**
 * Helpers for recording client demo videos with Playwright: a caption bar, a visible pointer,
 * and a "director" that moves the pointer to things before clicking them, at a watchable pace.
 */
import { request } from '@playwright/test';

export const BASE = process.env.DEMO_URL ?? 'http://localhost:3000';
export const PASSWORD = 'Password123!';
export const SIZE = { width: 1280, height: 720 };
const HEADERS = { 'x-glassdesk-client': 'web' };

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Runs in every page: caption bar and pointer, kept across page loads in sessionStorage. */
export function overlay() {
  const ensure = () => {
    if (!document.body) return;
    let c = document.getElementById('__demo_caption');
    if (!c) {
      c = document.createElement('div');
      c.id = '__demo_caption';
      Object.assign(c.style, {
        position: 'fixed', left: '50%', bottom: '22px', transform: 'translateX(-50%)', maxWidth: '82%',
        padding: '10px 20px', borderRadius: '12px', background: 'rgba(17,24,39,.9)', color: '#fff',
        font: '600 19px/1.35 system-ui, "Segoe UI", sans-serif', zIndex: '2147483647', pointerEvents: 'none',
        textAlign: 'center', boxShadow: '0 6px 24px rgba(0,0,0,.25)',
      });
      document.body.appendChild(c);
    }
    const t = sessionStorage.getItem('__demo_caption') || '';
    if (c.textContent !== t) c.textContent = t;
    c.style.display = t ? 'block' : 'none';
    if (!document.getElementById('__demo_cursor')) {
      const k = document.createElement('div');
      k.id = '__demo_cursor';
      Object.assign(k.style, {
        position: 'fixed', width: '24px', height: '24px', borderRadius: '50%', background: 'rgba(239,68,68,.3)',
        border: '2px solid rgba(220,38,38,.95)', zIndex: '2147483647', pointerEvents: 'none',
        transform: 'translate(-50%,-50%)', left: `${sessionStorage.getItem('__demo_x') || -60}px`,
        top: `${sessionStorage.getItem('__demo_y') || -60}px`, transition: 'transform .12s',
      });
      document.body.appendChild(k);
    }
  };
  window.__demoDraw = ensure;
  document.addEventListener('DOMContentLoaded', ensure);
  setInterval(ensure, 300);
  const cursor = () => document.getElementById('__demo_cursor');
  window.addEventListener('mousemove', (e) => {
    const k = cursor();
    if (k) { k.style.left = `${e.clientX}px`; k.style.top = `${e.clientY}px`; }
    sessionStorage.setItem('__demo_x', String(e.clientX));
    sessionStorage.setItem('__demo_y', String(e.clientY));
  }, true);
  window.addEventListener('mousedown', () => { const k = cursor(); if (k) k.style.transform = 'translate(-50%,-50%) scale(.65)'; }, true);
  window.addEventListener('mouseup', () => { const k = cursor(); if (k) k.style.transform = 'translate(-50%,-50%)'; }, true);
}

/** Watchable versions of the usual Playwright actions. */
export function director(page) {
  const d = {
    page,
    /** Who is signed in, so joined scenes don't sign in twice. */
    user: null,
    async caption(text, hold = 0) {
      await page.evaluate((t) => { sessionStorage.setItem('__demo_caption', t); window.__demoDraw?.(); }, text);
      if (hold) await sleep(hold);
    },
    async point(loc) {
      await loc.waitFor({ state: 'visible' });
      await loc.evaluate((el) => el.scrollIntoView({ behavior: 'smooth', block: 'center' }));
      await sleep(500);
      const b = await loc.boundingBox();
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 28 });
      await sleep(300);
    },
    async click(loc, after = 900) {
      await d.point(loc);
      await loc.click();
      await sleep(after);
    },
    async type(loc, text) {
      await d.point(loc);
      await loc.click();
      await loc.fill('');
      await loc.pressSequentially(text, { delay: 65 });
      await sleep(500);
    },
    async select(loc, label) {
      await d.point(loc);
      await loc.selectOption({ label });
      await sleep(1100);
    },
    async show(loc, hold = 1800) {
      await loc.waitFor({ state: 'visible' });
      await loc.evaluate((el) => el.scrollIntoView({ behavior: 'smooth', block: 'center' }));
      await sleep(hold);
    },
    async top(hold = 600) {
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
      await sleep(hold);
    },
    /** A link in the main menu (top bar on desktop). */
    nav(name) {
      return page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name, exact: true }).filter({ visible: true }).first();
    },
    /** Signs in on camera; a scene that follows one by the same person just carries on. */
    async login(email) {
      if (d.user === email) {
        await page.goto(`${BASE}/dashboard`);
        await sleep(1200);
        return;
      }
      d.user = email;
      await page.context().clearCookies();
      await page.goto(`${BASE}/login`);
      await sleep(800);
      await d.type(page.getByLabel('Email'), email);
      await d.type(page.getByLabel('Password'), PASSWORD);
      await d.click(page.getByRole('button', { name: 'Sign in' }), 400);
      await page.waitForURL(/\/dashboard/);
      await sleep(1500);
    },
  };
  return d;
}

/** An API session for setting things up off camera. */
export async function apiAs(email) {
  const api = await request.newContext({ baseURL: BASE, extraHTTPHeaders: HEADERS });
  const res = await api.post('/api/auth/login', { data: { email, password: PASSWORD } });
  if (res.status() !== 200) throw new Error(`login ${email}: ${res.status()}`);
  return api;
}

export async function ok(res, what) {
  if (res.status() >= 300) throw new Error(`${what}: ${res.status()} ${await res.text()}`);
  return res.status() === 204 ? null : res.json();
}

/** Refuses to record unless the app runs on a demo database (never the everyday or e2e one). */
export async function assertDemoDatabase() {
  const api = await request.newContext({ baseURL: BASE });
  const res = await api.get('/api/health').catch(() => null);
  if (!res || !res.ok()) throw new Error(`The app is not running at ${BASE}. Start it with: pnpm start:demo`);
  const { database } = await res.json();
  await api.dispose();
  if (!String(database).includes('demo')) {
    throw new Error(`The app is using the "${database}" database. Record only on glassdesk_demo: pnpm demo:db, then pnpm start:demo`);
  }
}
