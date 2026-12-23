#!/usr/bin/env node
/**
 * Records client demo videos of the app running on the demo database.
 *
 *   pnpm demo:db && pnpm build && pnpm start:demo      (in another terminal)
 *   pnpm demo:record ordering                          one scene
 *   pnpm demo:record invoice-pdf statements --name 2026-12-21-invoices
 *   pnpm demo:record --milestone 7                     every scene of a milestone, one video
 *   pnpm demo:record --list
 *
 * Videos are .webm, 1280×720, saved to --out <folder>, or DEMO_VIDEO_DIR, or demo-videos/ in the repo (which
 * git ignores). Each run also saves a few still frames next to the video, for a quick check.
 */
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertDemoDatabase, director, overlay, SIZE } from './lib.mjs';
import { SCENES } from './scenes.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  if (i === -1) return undefined;
  const value = args[i + 1];
  args.splice(i, 2);
  return value;
};

if (args.includes('--list')) {
  for (const [id, s] of Object.entries(SCENES)) console.info(`${id.padEnd(14)} milestone ${s.milestone}  ${s.title}`);
  process.exit(0);
}

const milestone = flag('--milestone');
const name = flag('--name');
const out = resolve(flag('--out') ?? process.env.DEMO_VIDEO_DIR ?? join(root, 'demo-videos'));
const ids = milestone ? Object.keys(SCENES).filter((id) => String(SCENES[id].milestone) === milestone) : args;
const unknown = ids.filter((id) => !SCENES[id]);
if (!ids.length || unknown.length) {
  console.error(unknown.length ? `Unknown scene: ${unknown.join(', ')}` : 'Name the scenes to record, or --milestone <n>. See --list.');
  process.exit(1);
}

const today = new Intl.DateTimeFormat('en-CA').format(new Date());
const file = `${name ?? `${today}-${milestone ? `milestone-${milestone}` : ids.join('-')}`}.webm`;

await assertDemoDatabase();
mkdirSync(out, { recursive: true });
// Full Chromium (not the headless shell), so the built-in PDF viewer works.
const browser = await chromium.launch({ channel: 'chromium' });
try {
  const prepared = {};
  for (const id of ids) if (SCENES[id].prepare) prepared[id] = await SCENES[id].prepare();

  const context = await browser.newContext({ viewport: SIZE, recordVideo: { dir: out, size: SIZE }, acceptDownloads: true });
  await context.addInitScript(overlay);
  const page = await context.newPage();
  page.setDefaultTimeout(20_000);
  try {
    const d = director(page);
    for (const id of ids) {
      console.info(`recording ${id}…`);
      await SCENES[id].run(page, d, prepared[id]);
    }
  } finally {
    const video = page.video();
    await context.close();
    await video.saveAs(join(out, file));
    await video.delete();
  }
  console.info(`saved ${join(out, file)}`);
  await frames(join(out, file));
} finally {
  await browser.close();
}

/** A few stills from the finished video (file-01.png …), to check it without watching it all. */
async function frames(video, count = 8) {
  const page = await browser.newPage({ viewport: SIZE });
  await page.goto(`file:///${video.replace(/\\/g, '/')}`);
  const v = page.locator('video');
  await v.waitFor();
  const duration = await v.evaluate(
    (el) =>
      new Promise((done) => {
        if (Number.isFinite(el.duration) && el.duration > 0) return done(el.duration);
        // WebM from a recording has no duration until the end is seeked to.
        el.addEventListener('seeked', () => done(el.duration), { once: true });
        el.currentTime = 1e9;
      }),
  );
  const dir = join(dirname(video), 'frames');
  mkdirSync(dir, { recursive: true });
  for (let i = 0; i < count; i++) {
    await v.evaluate((el, t) => new Promise((r) => { el.pause(); el.addEventListener('seeked', r, { once: true }); el.currentTime = t; }), (duration * (i + 0.5)) / count);
    await page.waitForTimeout(150);
    await v.screenshot({ path: join(dir, `${file.replace(/\.webm$/, '')}-${String(i + 1).padStart(2, '0')}.png`) });
  }
  await page.close();
  console.info(`${Math.round(duration)}s; ${count} stills in ${dir}`);
}
