# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

## Connecting Supabase

1. Create a project at supabase.com.
2. In the project's **SQL editor**, run `supabase/migrations/0001_init.sql` (it includes the grants in `0002_grants.sql`).
3. Copy `.env.example` to `.env.local` and fill in the Project URL and the anon (public) key from **Project Settings → API**.
4. Restart `npm run dev`. The app now asks you to sign in, and syncs your work to your account.

Without keys, Loopee runs in this-browser-only mode.

## App install and updates (PWA)

Loopee installs to the home screen (iPhone: Safari → Share → Add to Home Screen; Android: Install).
Each deploy updates every open copy within about a minute, or as soon as the app comes back on screen.
Icons are generated from `public/logo.svg` with `npx pwa-assets-generator`.

## Reminder notifications

1. In the Supabase SQL editor, run `supabase/migrations/0003_push.sql`.
2. Set the function secrets (keys were generated into `supabase/functions.env`, which is not committed):
   `npx supabase secrets set --env-file supabase/functions.env --project-ref <project-id>`
3. Deploy the function: `npx supabase functions deploy send-reminders --no-verify-jwt --project-ref <project-id>`
4. Open `supabase/migrations/0004_schedule.sql`, replace `<project-ref>` and `<cron-secret>` (from `supabase/functions.env`), and run it in the SQL editor. It runs the function every minute.
5. In Loopee, open your profile and tap **Turn on reminders** on each device. On iPhone, add Loopee to the home screen first (iOS 16.4 or later).

## Deleting accounts

Deploy the function that lets people delete their own account (it uses Supabase's built-in admin key, so nothing else to set):
`npx supabase functions deploy delete-account --project-ref <project-id>`

## Campaigns and series

Run `supabase/migrations/0005_collections.sql` in the Supabase SQL editor. Until you do, campaigns and series stay on the device they were made on.
