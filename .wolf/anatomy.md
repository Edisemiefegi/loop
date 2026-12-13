# anatomy.md

> Auto-maintained by OpenWolf. Last scanned: 2026-12-13T17:54:40.675Z
> Files: 179 tracked | Anatomy hits: 0 | Misses: 0

> Project structure index. Auto-maintained by OpenWolf hooks and daemon.
> Run `openwolf scan` to generate, or wait for the first Claude Code session.
> Status: Pending initial scan

## ./

- `.gitignore` — Git ignore rules (~79 tok)
- `.oxlintrc.json` (~70 tok)
- `CLAUDE.md` — OpenWolf (~99 tok)
- `components.json` (~148 tok)
- `creative-workspace-v1.html` — Creative Workspace Prototype (~10336 tok)
- `creative-workspace-v2.html` — Creative Workspace Prototype (~18231 tok)
- `creative-workspace-v3.html` — Creative Workspace Prototype (~18134 tok)
- `creative-workspace-v4.html` — Creative Workspace Prototype (~23707 tok)
- `creative-workspace-v5.html` — Creative Workspace Prototype (~24687 tok)
- `creative-workspace-v6.html` — Creative Workspace Prototype (~24686 tok)
- `creative-workspace-v7.html` — Creative Workspace Prototype (~30048 tok)
- `creative-workspace.html` — Creative Workspace Prototype (~29249 tok)
- `index.html` — Loopee (~246 tok)
- `package.json` — Node.js package manifest (~476 tok)
- `pwa-assets.config.ts` — Builds the app icons (favicon, Android, maskable and iPhone home-screen) from the logo. (~145 tok)
- `README.md` — Project documentation (~797 tok)
- `server.mjs` — Local prototype server: serves the page and looks up link previews. Listens on this computer only. (~1416 tok)
- `tsconfig.app.json` (~219 tok)
- `tsconfig.json` — TypeScript configuration (~66 tok)
- `tsconfig.node.json` (~160 tok)
- `vercel.json` (~190 tok)
- `vite.config.ts` — Vite build configuration (~517 tok)

## docs/

- `iphone-shortcut.md` — "Save to Loopee" for iPhone (~867 tok)
- `posthog-guide.md` — Using PostHog with Loopee (~2063 tok)

## promo/

- `index.html` — Loopee — product film (~9264 tok)
- `render.mjs` — Renders promo/index.html frame-by-frame with headless Chromium, then muxes with ffmpeg. (~643 tok)
- `soundtrack.py` — Synthesises the Loopee film soundtrack (music bed + SFX), timed to index.html's timeline. (~2867 tok)

## samples/

- `test-import.csv` (~483 tok)
- `test-import.txt` (~324 tok)

## src/

- `index.css` — Styles: 21 rules, 112 vars, 1 media queries, 6 animations, 1 layers (~1969 tok)
- `main.tsx` (~164 tok)
- `router.tsx` — router (~545 tok)
- `sw.ts` — / <reference lib="webworker" /> (~508 tok)

## src/components/__tests__/

- `components.test.tsx` — b (~418 tok)

## src/components/brand/

- `logo.tsx` — Loopee's mark: a looping "l" that ends in a dot, like a post going out and the (~376 tok)

## src/components/calendar/

- `calendar-card.tsx` — Colours of the dots under each day, keyed by ISO date. (~2033 tok)

## src/components/cards/

- `brand-card.tsx` — Larger brand card for the Brands page. (~488 tok)
- `brand-tile.tsx` — Square brand picture with a name pill, like the Clients row on Home. (~613 tok)
- `idea-card.tsx` — IdeaCard (~829 tok)
- `piece-card.tsx` — PieceCard (~743 tok)
- `post-card.tsx` — "tall" for rails on Home, "wide" for lists like the calendar day. (~976 tok)
- `reminder-row.tsx` — Icon tile on the left (due work, key dates). Omit to show a tick circle instead. (~595 tok)

## src/components/feedback/

- `empty-art.tsx` — Small, quiet illustrations for empty states, drawn with theme colours so they work in light and dark. (~1330 tok)
- `empty-state.tsx` — A small illustration; or pass `icon` for a simple icon tile. (~454 tok)
- `error-state.tsx` — Shown when loading fails; offers a retry. (~210 tok)
- `save-status.tsx` — Small "Saving… / Saved / Could not save" indicator for editors. (~232 tok)
- `spinner.tsx` — Centered spinner for a whole page or panel while it loads. (~203 tok)

## src/components/forms/

- `drop-zone.tsx` — Shows a spinner while files upload. (~567 tok)
- `field.tsx` — Classes shared by every text box, select and textarea. (~516 tok)
- `inputs.tsx` — TextField (~768 tok)
- `rows-editor.tsx` — "a, b, #c" → ["a", "b", "c"] (~1458 tok)
- `search-input.tsx` — SearchInput (~356 tok)
- `switch-field.tsx` — SwitchField (~255 tok)
- `tag-input.tsx` — Show tags as #tag. (~881 tok)

## src/components/layout/

- `app-shell.tsx` — Page frame: content column, bottom fade, floating nav, create menu and shared panels. (~456 tok)
- `bottom-nav.tsx` — Floating pill nav plus the round create button. Same on every screen size. (~568 tok)
- `create-menu.tsx` — ITEMS (~440 tok)
- `grids.tsx` — 1 → 2 → 3 columns for piece and post cards. (~358 tok)
- `selection.tsx` — Select mode for a list: which ids are picked, and whether select mode is on. (~1004 tok)

## src/components/media/

- `link-viewer.tsx` — False when the site is known to refuse being shown inside other apps. (~996 tok)
- `viewer.tsx` — Full-screen viewer for a link or an image, opened from anywhere with openViewer(). (~580 tok)

## src/components/ui/

- `brand-dot.tsx` — BrandDot (~99 tok)
- `button.tsx` — Shows a spinner, keeps the width and blocks clicks. (~629 tok)
- `card.tsx` — White rounded surface used everywhere. (~80 tok)
- `chip.tsx` — Colour dot before the label, e.g. a brand colour. (~746 tok)
- `dialog.tsx` — Dialog — renders modal (~1165 tok)
- `icon-button.tsx` — Required: icon buttons have no visible text. (~461 tok)
- `input.tsx` — Input (~297 tok)
- `label.tsx` — Label (~144 tok)
- `media.tsx` — Shown when there is no image: brand colour + text. (~427 tok)
- `overlay-tag.tsx` — Dark glass label that sits on top of images. (~121 tok)
- `page-header.tsx` — PageHeader (~244 tok)
- `panel.tsx` — Bottom sheet on phones, centred card on larger screens. Used for filters, reminders, menus. (~695 tok)
- `pill-tabs.tsx` — Tabs inside one white pill, e.g. Upcoming 4 · Drafts 2 · Feed view. (~458 tok)
- `platform-badge.tsx` — Round white badge with the platform's short name, used on image cards. (~167 tok)
- `platform-icon.tsx` — A platform's logo. In colour, black logos (TikTok, X, Threads) use the text colour (~508 tok)
- `progress-bar.tsx` — 0 to 1. (~232 tok)
- `section-header.tsx` — Text for the right-hand action, e.g. "See all". (~372 tok)
- `segmented.tsx` — Two or three equal pill buttons, e.g. Weekly / Monthly. (~302 tok)
- `sheet.tsx` — Sheet (~1263 tok)
- `skeleton.tsx` — Skeleton (~80 tok)
- `sonner.tsx` — Toaster (~351 tok)
- `stat-group.tsx` — Row of big numbers with labels, split by thin lines. (~282 tok)
- `switch.tsx` — Switch (~514 tok)
- `textarea.tsx` — Textarea (~241 tok)

## src/data/

- `actions.ts` — Turns an idea into a piece, carrying its words, pictures, link and platform. (~2962 tok)
- `auto-stats.ts` — Numbers fetched automatically in the cloud (YouTube for now), by post id. (~449 tok)
- `filters.ts` — Filters shared by Ideas, Content and Calendar, kept while you move between pages. (~558 tok)
- `selectors.ts` — Pillar names for a brand (from its profile, then any used on pieces), or for all brands. (~496 tok)
- `store.ts` — Local data store, saved in this browser. It stands in for Supabase: (~1776 tok)
- `sync.ts` — Which store list lives in which table. (~1258 tok)
- `use-initial-load.ts` — True while the app's data is first loading: the first pull from Supabase (~181 tok)

## src/data/__tests__/

- `collections.test.ts` — Declares piece (~356 tok)

## src/features/agenda/

- `agenda-list.tsx` — Reminders, due pieces and key dates as rows. (~492 tok)

## src/features/auth/

- `account-card.tsx` — Signed-in email, sync status, password change and sign out. (~916 tok)
- `auth-gate.tsx` — Tracks the session for the whole app. (~568 tok)
- `delete-account.tsx` — Danger zone: permanently delete the account and everything in it. (~1240 tok)
- `session.ts` — Tracks the signed-in session and starts or stops syncing with it. (~270 tok)
- `sign-in-page.tsx` — Asks Supabase whether the Google provider is switched on. (~1796 tok)

## src/features/brands/

- `brand-profile.tsx` — The 13 profile sections, saved as you type. (~4562 tok)
- `brand-settings.tsx` — Name, colour, logo and delete. Changes apply straight away. (~1038 tok)

## src/features/collections/

- `collection-picker.tsx` — Prefer and tag new ones with this brand. (~1334 tok)
- `playlist-card.tsx` — A campaign or series shown like a playlist: a stacked cover with the piece count (~770 tok)
- `progress-line.tsx` — Bar plus "4 of 7 posted · 2 scheduled · 1 to make". (~187 tok)

## src/features/export/

- `export-panel.tsx` — Pieces on screen right now (after filters and stage). (~1355 tok)

## src/features/filters/

- `filter-panel.tsx` — Round filter button with a count, opening the filter panel for the given keys. (~829 tok)

## src/features/import/

- `file-import.tsx` — Creates one piece per item, filled in the same way you'd fill the content editor. (~3230 tok)
- `import-panel.tsx` — Import a content calendar from a file or pasted text. (~151 tok)

## src/features/insights/

- `brand-insights.tsx` — Brand → Insights: how this brand's posts are doing, and what to make more of. (~1757 tok)
- `results-card.tsx` — A piece's numbers, one row per platform it went to. Automatic numbers (YouTube) are (~1886 tok)
- `week-card.tsx` — Home → This week, kept to one quiet card: how much of this week's plan is out, (~877 tok)

## src/features/onboarding/

- `getting-started.tsx` — First-run checklist on Home: five steps that set up a working loop. Each row is the shortcut to do it. (~1602 tok)
- `product-tour.tsx` — Start the tour from anywhere (e.g. Profile → Take the tour). (~2038 tok)

## src/features/pieces/

- `assets.tsx` — Pictures and links that belong to a piece. Everything opens inside the app. (~1412 tok)
- `part-editor.tsx` — One block of a piece: text, a list, numbered scenes/slides, images or links. (~1908 tok)
- `publishing.tsx` — Platform chips: tick where the piece goes. (~2138 tok)

## src/features/reminders/

- `reminder-panel.tsx` — Open from anywhere: openReminder() for a new one, openReminder(r) to edit. (~721 tok)

## src/features/share/

- `share-key-card.tsx` — The "Save to Loopee" iPhone Shortcut, shared from iCloud. Set once it's made. (~1524 tok)

## src/features/support/

- `feedback-panel.tsx` — Profile → Help and feedback: a row that opens a short form. Messages go to the Loopee team in PostHo (~1549 tok)

## src/hooks/

- `use-autosave.ts` — Saves `value` a moment after it stops changing, and reports Saving / Saved / Could not save. (~251 tok)
- `use-keep-selected-visible.ts` — For sideways-scrolling rows of chips or tabs: whenever the selected one changes, (~269 tok)
- `use-simulated-load.ts` — Pretends to load for `ms`, then returns false. Only for demos until real data exists. (~118 tok)

## src/lib/

- `agenda.ts` — Reminders, pieces going out and brand key dates between two dates, in order. (~556 tok)
- `analytics.ts` — Product analytics (PostHog): which steps people reach, so we can see where they drop off. (~587 tok)
- `brand-profile.ts` — A brand with every profile field filled in, so editors never meet undefined. (~251 tok)
- `content-export.ts` — Same columns, in the same order, as the import template, so an export can be imported back. (~1378 tok)
- `content-import.ts` — One piece of content found in an imported file. (~4606 tok)
- `content-schema.ts` — Kinds of parts a piece can be made of. (~2453 tok)
- `dates.ts` — "Today", "Tomorrow", "Yesterday" or "Sat 28 Nov". (~417 tok)
- `embeds.ts` — Turns a pasted link into something the app can show itself: (~1185 tok)
- `images.ts` — Shrinks a picked image and returns it as a data URL. Swapped for Supabase Storage later. (~259 tok)
- `insights.ts` — Automatic numbers fetched in the cloud, by post id. They win over typed-in ones. (~2077 tok)
- `link-details.ts` — Reads a link's title, description, author, thumbnail and hashtags through the (~362 tok)
- `links.ts` — Works out where a pasted link comes from. No network: real previews come from a server later. (~278 tok)
- `platforms.ts` — Exports PLATFORMS (~167 tok)
- `publishing.ts` — The field where each platform keeps its main text. (~2228 tok)
- `sample-data.ts` — Simple illustrated covers, so the example page needs no network. (~2811 tok)
- `share.ts` — Where the service worker keeps images shared into Loopee until the app picks them up. (~534 tok)
- `supabase.ts` — Null when the keys are not set: the app then runs in this-browser-only mode. (~123 tok)
- `types.ts` — Short label under the brand tile. (~1409 tok)
- `utils.ts` — Exports initials, truncate (~90 tok)

## src/lib/__tests__/

- `content-export.test.ts` — Declares piece (~659 tok)
- `content-import.test.ts` — Declares rows (~939 tok)
- `embeds.test.ts` — Declares d (~439 tok)
- `publishing.test.ts` — Declares piece (~892 tok)

## src/pages/

- `brand-page.tsx` — TABS — uses useParams, useNavigate, useState (~2673 tok)
- `brands-page.tsx` — BrandsPage — renders form — uses useState, useNavigate (~860 tok)
- `calendar-page.tsx` — CHIP_TEXT (~3430 tok)
- `collection-page.tsx` — A campaign or series: what it is, how it's going, and its pieces in order. (~2632 tok)
- `components-page.tsx` — Section — uses useState (~5899 tok)
- `content-page.tsx` — TABS (~2427 tok)
- `home-page.tsx` — greeting — uses useNavigate (~1962 tok)
- `idea-page.tsx` — /ideas/new and /ideas/:id. New ideas save on ✓; existing ones save as you type. (~3340 tok)
- `ideas-page.tsx` — IdeasPage — uses useNavigate (~1132 tok)
- `landing-page.tsx` — The loop drawn behind the hero: one line through idea, make, post and learn, with a dot travelling round it. (~5721 tok)
- `piece-page.tsx` — Switching format swaps the writing parts to the new format's set, in its order. (~2666 tok)
- `placeholder-page.tsx` — PlaceholderPage (~168 tok)
- `profile-page.tsx` — Your profile and app settings, opened from the button on Home. (~2466 tok)
- `share-target-page.tsx` — /share-target: where "Share to Loopee" lands (the service worker sends it here). (~671 tok)
- `week-page.tsx` — "Your week": what went out, how it did, the streak, and a nudge to plan next week. The Friday wrap-u (~1201 tok)

## src/providers/

- `app-providers.tsx` — queryClient (~231 tok)

## src/pwa/

- `install-prompt.tsx` — Steps for adding Loopee to an iPhone home screen (Safari has no install button). (~1031 tok)
- `install.ts` — Android and desktop Chrome hand us this event; we hold on to it until the user taps Install. (~674 tok)
- `notifications-card.tsx` — Turn reminder notifications on for this device. (~555 tok)
- `notifications.ts` — Whether this device gets reminder notifications, and switches to turn them on or off. (~706 tok)
- `register.ts` — Registers the service worker and keeps the app current: it checks for a new (~238 tok)

## src/test/

- `setup.ts` (~12 tok)

## supabase/functions/_shared/

- `nudges.ts` — Profile → Notifications. Anything missing counts as on; quiet hours are off unless set. (~2199 tok)

## supabase/functions/delete-account/

- `index.ts` — Supabase Edge Function: permanently deletes the signed-in person's account. (~489 tok)

## supabase/functions/link-preview/

- `index.ts` — Supabase Edge Function: reads a public link's details (title, description, (~2002 tok)

## supabase/functions/save-shared/

- `index.ts` — Width and height from a JPEG or PNG's header, without decoding it. (~2075 tok)

## supabase/functions/send-reminders/

- `index.ts` — "2026-12-01" + "15:00" in a time zone → the moment it happens. (~1308 tok)

## supabase/migrations/

- `0001_init.sql` — Loopee: first schema. (~679 tok)
- `0002_grants.sql` — Let signed-in users use the tables. Row Level Security (from 0001) still limits (~108 tok)
- `0003_push.sql` — Phone notifications for reminders. (~328 tok)
- `0004_schedule.sql` — Runs the send-reminders function every minute. (~290 tok)
- `0005_collections.sql` — Campaigns and series. (~230 tok)
- `0006_service_grants.sql` — Let the server-side functions (send-reminders, delete-account) use the tables. (~167 tok)
- `0007_share_keys.sql` — Personal share keys for "Save to Loopee" from an iPhone Shortcut. (~258 tok)
