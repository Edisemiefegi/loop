// Renders promo/index.html frame-by-frame with headless Chromium, then muxes with ffmpeg.
//   node promo/render.mjs --stills 1,3.5,5       → promo/out/still-<t>.jpg
//   node promo/render.mjs                        → promo/out/frames/*.jpg + loopee-film.mp4
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const dir = path.dirname(new URL(import.meta.url).pathname);
const out = path.join(dir, 'out');
fs.mkdirSync(out, { recursive: true });
const args = process.argv.slice(2);
const stillsArg = args.includes('--stills') ? args[args.indexOf('--stills') + 1] : null;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || (process.env.HOME + '/Library/Caches/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-mac-x64/chrome-headless-shell'), args: ['--allow-file-access-from-files', '--disable-web-security'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
page.on('pageerror', e => console.error('pageerror', e.message));
page.on('console', m => { if (m.type() === 'error') console.error('console', m.text()); });
await page.goto('file://' + path.join(dir, 'index.html'));
await page.evaluate(() => window.ready);

if (stillsArg) {
  for (const t of stillsArg.split(',').map(Number)) {
    await page.evaluate(t => window.seek(t), t);
    await page.screenshot({ path: path.join(out, `still-${t}.jpg`), type: 'jpeg', quality: 80 });
  }
  console.log('stills done');
} else {
  const { DUR, FPS } = await page.evaluate(() => ({ DUR: window.DUR, FPS: window.FPS }));
  const fdir = path.join(out, 'frames'); fs.rmSync(fdir, { recursive: true, force: true }); fs.mkdirSync(fdir);
  const n = Math.round(DUR * FPS);
  for (let i = 0; i < n; i++) {
    await page.evaluate(t => window.seek(t), i / FPS);
    await page.screenshot({ path: path.join(fdir, String(i).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 95 });
    if (i % 60 === 0) console.log(`frame ${i}/${n}`);
  }
  const audio = path.join(out, 'soundtrack.wav');
  const mp4 = path.join(out, 'loopee-film.mp4');
  const ff = ['-y', '-framerate', String(FPS), '-i', path.join(fdir, '%05d.jpg')];
  if (fs.existsSync(audio)) ff.push('-i', audio, '-c:a', 'aac', '-b:a', '192k', '-shortest');
  ff.push('-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4);
  execFileSync('ffmpeg', ff, { stdio: 'inherit' });
  console.log('wrote', mp4);
}
await browser.close();
