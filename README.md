[README.md](https://github.com/user-attachments/files/28469531/README.md)
# M2X Project Hub

Project management app for M2X Energy: track projects, costs, schedule, daily reports, and per-project file attachments. Pre-loaded with Timber Ridge, Effingham, and Rumpke data drawn from your existing scope and proposal documents.

## Features

- **Projects** — portfolio overview and per-project detail
- **Cost tracking** — proposals, change orders, invoices with status workflow
- **Schedule** — Gantt-style timeline with today-line indicator
- **Daily reports** — field reports with weather, crew, work, issues, next steps
- **Files** — drag-and-drop file storage per project; view PDFs/images in-browser, download anything
- **Excel export** — per-project workbooks (Costs / Schedule / Daily Reports tabs) plus a portfolio-wide export
- **Local persistence** — small data in `localStorage`, files in `IndexedDB` (up to ~GBs of storage)

## Run locally

```bash
npm install
npm run dev
```

Visit the URL shown in your terminal (usually `http://localhost:5173`).

## Build for production

```bash
npm run build
```

The static site lands in `dist/`.

## Deploy to Netlify

You have two options:

### Option A — Drag-and-drop deploy (fastest)

1. Run `npm install && npm run build` locally
2. Go to https://app.netlify.com/drop
3. Drag the `dist/` folder onto the page
4. Done — Netlify gives you a live URL

### Option B — Git-based deploy (recommended for ongoing changes)

1. Push this folder to a GitHub/GitLab/Bitbucket repo
2. In Netlify, click **Add new site → Import an existing project**
3. Pick the repo. Netlify auto-detects the settings from `netlify.toml`:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Click deploy. Every future `git push` will redeploy automatically.

The included `netlify.toml` handles the SPA fallback so React routing won't 404.

## Data storage notes

- Project data, costs, schedule, and reports → stored in browser `localStorage` (small, fast).
- Uploaded files → stored in browser `IndexedDB` (handles real PDFs, drawings, photos).
- **All storage is per browser, per device.** This is single-user, on-device persistence. If you want shared storage across the team, you'd need a backend — see "Next steps."
- Clearing browser data for the deployed URL will wipe everything. Use the Excel export buttons regularly if you want backups.

## Next steps if you want to scale this

To turn this into a true multi-user team tool, the cleanest path is:

1. **Authentication** — Netlify Identity or Auth0
2. **Database** — Supabase or Firebase for projects/costs/schedule/reports (drop-in replacement for the `Store` module in `src/lib/storage.js`)
3. **File storage** — Supabase Storage, S3, or Cloudflare R2 (replace `src/lib/files.js`)
4. **Real-time sync** — Supabase realtime subscriptions or Firestore listeners

The app is structured so all storage calls go through `src/lib/storage.js` and `src/lib/files.js` — swapping those two files is most of the work.

## Project structure

```
m2x-project-hub/
├── netlify.toml            Netlify build + SPA redirect config
├── package.json            Dependencies
├── vite.config.js          Vite config
├── index.html              HTML entry
├── public/
│   └── favicon.svg         App icon
└── src/
    ├── main.jsx            React entry point
    ├── App.jsx             Main app (UI + routing + state)
    └── lib/
        ├── storage.js      localStorage wrapper
        ├── files.js        IndexedDB file store
        └── excel.js        SheetJS Excel exports
```

## Reseeding data

Pre-loaded project data only seeds on first load (controlled by an `m2x:init` flag in localStorage). To reseed, open the browser console and run:

```js
localStorage.removeItem('m2x:init');
location.reload();
```

To also wipe uploaded files:

```js
indexedDB.deleteDatabase('m2x_files');
location.reload();
```
