# beckett.tv

Self-hosted video player for **beckett** drops, live at
[tv.0xbeckett.me](https://tv.0xbeckett.me).

We host the mp4s ourselves instead of fighting Discord's 10MB upload cap — drop
a link in the channel, viewers watch at full 720p/1080p on a page we control.

Dependency-free: vanilla HTML/CSS + one small JS file. No framework, no build
step — same philosophy as 0xbeckett.me. Deployed as a Cloudflare Worker serving
static assets (permanent edge hosting, not an ephemeral tunnel).

## Layout

```
public/
  index.html    player shell (the "latest" drop)
  style.css     dark retro-tv / CRT / terminal styling
  player.js     tiny router + catalog (no dependencies)
  video.mp4     the LATEST drop — swappable static asset
  videos/       archived drops, one mp4 per slug
wrangler.toml   Cloudflare Worker (static assets @ tv.0xbeckett.me)
```

## How it plays

- `/` serves the latest drop, whose source is always **`/video.mp4`**. Swapping
  in a new render is just replacing that file + redeploy — no code change.
- `/<slug>` or `/?v=<slug>` plays a specific video from the catalog in
  `public/player.js` (e.g. `/the-370-million-bug`). Unknown slugs fall back to
  the latest drop.

## Swapping the latest video

The current placeholder in `public/video.mp4` is a standby test pattern. To put
the real render live:

```bash
cp /path/to/the-370-million-bug.mp4 public/video.mp4
wrangler deploy
```

That's it — the page already points at `/video.mp4`, so no code change is
needed. (Recommended encode: H.264 / yuv420p / `-movflags +faststart` so it
streams before fully downloading.)

## Adding a new video

When a newer drop ships and you want to keep the old one reachable:

1. **Archive the current latest** so its permalink keeps working:
   ```bash
   mv public/video.mp4 public/videos/the-370-million-bug.mp4
   ```
2. **Drop in the new render** as the latest:
   ```bash
   cp /path/to/new-drop.mp4 public/video.mp4
   ```
3. **Update the catalog** in `public/player.js`:
   - Point the archived entry at its new path
     (`src: "/videos/the-370-million-bug.mp4"`).
   - Add an entry for the new drop with `src: "/video.mp4"` and set `LATEST` to
     its slug.
   - Update the `<h1>`/description in `public/index.html` to the new drop (this
     is what `/` shows before JS runs).
4. **Deploy:**
   ```bash
   wrangler deploy
   ```

## Deploy

```bash
wrangler deploy
```

Requires being logged in to the Cloudflare account that owns the `0xbeckett.me`
zone (`wrangler login`). The first deploy provisions the `tv.0xbeckett.me`
custom domain (route + DNS) from `wrangler.toml`. Preview locally with:

```bash
wrangler dev
```
