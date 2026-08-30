# HabitFlow — Habits, Planner, Workout, Study, Nutrition, Sleep & Journal (PWA)

An installable, offline-first Progressive Web App. Started life as a single
habit tracker; this upgrade keeps that tracker fully intact (same data, same
storage key, same streak/XP/achievement logic) and adds a full set of daily
life-tracking sections around it, redesigned with a modern Material Design 3
inspired look — rounded cards, light/dark themes, and smooth animations.

## What's in it

- **Home Dashboard** — one glance at today: habit completion ring, quick
  cards for planner/workout/study/water/sleep/journal, and today's habits.
- **Habits** — the original tracker: streaks, XP, levels, achievements,
  calendar heat-view, daily/weekly frequency, reminders. Unchanged behavior.
- **Daily Planner** — day-by-day task list with time, priority, and notes.
- **Workout** — log sessions with exercises **you type yourself** (sets,
  reps, weight) — no preloaded exercise library, ever.
- **Study Planner** — subject/topic sessions with planned duration.
- **Nutrition** — meals by type (breakfast/lunch/dinner/snack) with optional
  calories, plus a daily water-glass tracker.
- **Sleep** — bedtime/wake time, computed duration, 5-star quality, notes.
- **Journal** — free-form dated entries with a mood tag.
- **Weekly Templates** — build a recurring Monday–Sunday plan once; matching
  items show up as one-tap "add to today" suggestions in Planner, Workout,
  and Study on the right weekday.
- **Progress** — charts across every section for the last 7 days (habits,
  planner completion, workout sessions, study minutes, sleep hours, mood).
- **Settings** — dark/light mode, habit reminders, and two clearly scoped
  data-reset options (habit tracker only, or everything).

No AI features and no preloaded exercise/food libraries anywhere — every list
is either fixed UI categories (meal types, mood tags) or built entirely from
what you type in yourself.

## Preserving your existing data

If you're upgrading from the original single-screen HabitFlow:

- Habit data is read from and written to the **exact same `localStorage`
  key** (`habitflow:state`) with the exact same shape, so your habits,
  streaks, XP, achievements and reminder setting all carry over with zero
  migration step.
- Your dark/light preference is automatically migrated the first time you
  open the upgraded app (read once from the old habit-state record, then
  stored under its own key going forward).
- Every new section (Planner, Workout, Study, Nutrition, Sleep, Journal,
  Templates) uses its own separate `localStorage` key, so nothing new can
  ever collide with or overwrite your existing habit data.
- All data stays on-device only — there's still no backend, no account, and
  no network calls anywhere in the app.

## Project structure

```
habitflow-pwa/
├── index.html                  # HTML shell, manifest link, theme-color, icons
├── package.json / vite.config.js / tailwind.config.js / postcss.config.js
├── vercel.json                 # Vercel build + header config
├── public/
│   ├── manifest.json           # PWA manifest
│   ├── sw.js                   # Service worker (offline support, stale-while-revalidate)
│   ├── favicon.ico
│   └── icons/                  # regular + maskable app icons
└── src/
    ├── main.jsx                 # Entry point, mounts App, registers sw.js
    ├── App.jsx                  # Shell: providers, data hooks, bottom nav, routing
    ├── storage.js                # localStorage-backed async storage shim (unchanged)
    ├── index.css                  # Design tokens (CSS vars, light/dark), animations
    ├── lib/
    │   ├── useStore.js            # generic offline-first persisted-collection hook
    │   ├── storageKeys.js          # every localStorage key used by the app, in one place
    │   ├── date.js                  # shared date helpers
    │   ├── id.js                     # id generator
    │   └── habitUtils.js              # original habit domain logic (streaks, XP, achievements)
    ├── context/
    │   ├── ThemeContext.jsx        # dark/light mode, with legacy-theme migration
    │   └── ToastContext.jsx         # global toast notifications
    ├── ui/
    │   └── primitives.jsx           # shared design-system components (Card, Sheet, Button, etc.)
    └── features/
        ├── dashboard/                # Home Dashboard
        ├── habits/                    # habit tracker (today list, details, calendar, form)
        ├── planner/                    # Daily Planner
        ├── workout/                     # Workout (user-entered exercises only)
        ├── study/                        # Study Planner
        ├── nutrition/                     # meals + water
        ├── sleep/                          # sleep log
        ├── journal/                         # mood journal
        ├── templates/                        # weekly Mon–Sun recurring templates
        ├── progress/                          # aggregated charts
        ├── settings/                           # appearance, reminders, data reset
        └── more/                                 # overflow module grid
```

## Run it locally

Requires Node.js 18+ and npm.

```bash
npm install
npm run dev
```

Open the printed local URL (usually `http://localhost:5173`). Service
workers register on `localhost` and HTTPS, so offline mode works in local
dev too.

Build a production bundle:

```bash
npm run build
npm run preview   # serve the dist/ build locally to sanity-check it
```

`npm run build` outputs static files into `dist/` — everything needed to
host anywhere that serves static files.

## Deploy to Vercel

**CLI:**
```bash
npm install -g vercel
vercel        # preview deploy
vercel --prod # promote to production
```

**Git + dashboard:** push to GitHub/GitLab/Bitbucket, then in
https://vercel.com click **Add New → Project → Import**. Vercel auto-detects
Vite (`npm run build`, output `dist/`) — just click **Deploy**. Every future
push to `main` redeploys automatically.

## Installing on a phone ("Add to Home Screen")

Once deployed over HTTPS:

- **Android (Chrome):** open the URL, tap the install banner if it appears,
  or use **⋮ menu → Add to Home screen / Install app**.
- **iOS (Safari):** **Share → Add to Home Screen**. iOS uses the regular
  (non-maskable) icon and has more limited offline/service-worker behavior
  than Android.

## Troubleshooting: white screen + 404 on `main.jsx` / `manifest.json` after deploying

This exact symptom (Vercel shows **Ready**, but the live URL is a blank white
screen, and the console shows `404` for `/src/main.jsx` and `/manifest.json`)
almost always means Vercel served the **raw, unbuilt source** instead of the
Vite production build — i.e. `vite build` never actually ran against this
project, or it ran against the wrong folder. The app's source code is not
the cause in this case (there's no client-side router or dynamic import in
this app, so a code-level path bug can't produce this exact pair of 404s).

Checklist, in order:

1. **Root Directory in Vercel must point at this folder.** If you uploaded
   or pushed a zip/repo where `habitflow-pwa/` is a *subfolder* (rather than
   pushing the contents of `habitflow-pwa/` as the repo root), open
   **Vercel → Project → Settings → General → Root Directory** and set it to
   `habitflow-pwa`. Without this, Vercel can't find `package.json` in the
   right place, silently falls back to a static file deploy, and you get
   exactly these 404s.
2. **Framework preset must be Vite.** This project's `vercel.json` now sets
   `"framework": "vite"` explicitly, plus explicit `installCommand`,
   `buildCommand`, and `outputDirectory` — this removes any guesswork Vercel
   would otherwise do. If your Vercel project's dashboard settings were
   manually overridden to something else (e.g. "Other"), reset the
   framework preset to **Vite** or clear the override so `vercel.json` wins.
3. **Redeploy after fixing settings** — a settings change alone doesn't
   retroactively fix an existing deployment; trigger a new deploy.
4. **Hard-reload / clear the service worker on your test device.** Because
   this app is a PWA, an *earlier broken deployment* may have installed a
   service worker that's still serving its own cached (broken) shell even
   after you fix and redeploy. To rule this out while testing: open dev
   tools → Application → Service Workers → **Unregister**, then also
   **Clear storage**, then hard-reload (or just test in a private/incognito
   window, which starts with no service worker).
5. Confirm the deploy logs actually show a `vite build` step completing and
   producing `dist/index.html` with a hashed `<script type="module"
   crossorigin src="/assets/index-XXXXXXXX.js">` tag — if the deploy log's
   `dist/index.html` still literally says `/src/main.jsx`, the build did not
   run and you're looking at a Root Directory / framework preset problem
   (steps 1–2 above), not a code problem.

`public/manifest.json` and `public/icons/*` are copied byte-for-byte to the
build output root by Vite automatically — nothing in this project needs a
manual copy step for them.

## Notes & limitations

- **Storage**: everything lives in the browser's `localStorage`, scoped
  per-domain, entirely offline — no server, no account, no sync between
  devices. Clearing site data/browser storage erases it.
- **Notifications**: habit reminder checks run every 30 seconds while the
  app is open and use the browser Notification API where permitted. True
  background push (firing while the app is closed) is out of scope.
- **Offline support**: the service worker precaches the app shell and
  progressively caches everything else you visit, so once you've opened the
  app online it keeps working fully offline afterward. The very first load
  still needs network access.
- **No AI, no preloaded libraries**: intentionally left out of this version,
  per the current design brief — exercises, subjects, and foods are always
  whatever you type in.
