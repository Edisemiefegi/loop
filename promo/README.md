# Loopee product film

Self-contained, outside the app's build (`src/`, Vite and tsc never see this folder).

- `index.html` – the film: a frame-seekable timeline (`seek(t)`) that animates the **real** Loopee UI,
  captured as static DOM snapshots in `screens/` and styled by the live site's own CSS (`app.css`, Geist).
  Preview live: open `index.html?play` in Chromium with `--allow-file-access-from-files`, or `?t=12.5` for one frame.
- `soundtrack.py` – synthesises the music bed and SFX, hit-synced to the timeline → `out/soundtrack.wav`.
- `render.mjs` – renders 1080×1920 @ 30fps with Playwright's Chromium and muxes with ffmpeg → `out/loopee-film.mp4`.

```bash
python3 promo/soundtrack.py
node promo/render.mjs                    # full film
node promo/render.mjs --stills 3.5,12   # review frames
```

`snaps/` and `screens/` hold data from a signed-in account, so they are git-ignored.
