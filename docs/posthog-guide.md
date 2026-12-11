# Using PostHog with Loopee

PostHog shows what people do in Loopee, so you can see where they get stuck and
whether they come back. It runs on PostHog's servers, not your Supabase, so it doesn't
use your database quota. The free tier covers about 1 million events a month.

PostHog's menus get renamed from time to time. If a name below doesn't match what you
see, use the search box at the top of PostHog (or press `Cmd+K`) and type the
feature's name ("Funnel", "Retention", "Activity").

---

## Part 1. Set it up (once, about 10 minutes)

### 1. Create your account and project
1. Go to **posthog.com** and click **Get started - free**.
2. When asked where to store data, pick **EU Cloud**. It's the safer choice for privacy
   rules, and Loopee is already set to use it.
3. Name the organization (for example "Loopee") and the project "Loopee".
4. When it asks how to install, skip the install guide. The code is already in Loopee.

### 2. Copy your project key
1. Open **Settings** (the gear at the bottom left), then **Project**.
2. Find **Project API key** (it starts with `phc_`). Click **copy**.
   This key is meant to be public: it can only *send* events, never read your data.
   It is not the same as a "Personal API key". Never put a personal key in the app.

### 3. Put the key into Loopee
1. In the project folder, open `.env.local` and add:
   ```
   VITE_POSTHOG_KEY=phc_your_key_here
   ```
   If you chose **US Cloud** instead of EU, also add
   `VITE_POSTHOG_HOST=https://us.i.posthog.com`.
2. On **Vercel**, open your project, go to **Settings → Environment Variables**,
   add `VITE_POSTHOG_KEY` with the same value (and `VITE_POSTHOG_HOST` if US), for
   Production, Preview and Development.
3. Redeploy (push a commit, or **Deployments → … → Redeploy**). Without the key,
   Loopee sends nothing, so this step turns analytics on.

### 4. Check events are arriving
1. Open the live site, sign in, and do a few things: open a few pages, create a piece.
2. In PostHog, open **Activity** (sometimes called **Events** or **Live events**) in the
   left menu. Within a minute you should see `$pageview` and `piece_created` rows.
3. Nothing after 5 minutes? Check the key in Vercel has no spaces, that you
   redeployed, and that an ad blocker isn't blocking PostHog in your own browser.

### 5. Leave yourself out of the numbers
Your own testing would skew everything while you have few users.
1. **Settings → Project → Filter out internal and test users** (it may be under
   "Product analytics").
2. Add a filter: **Person** property `$initial_referring_domain` or, simpler, your
   own user id: open **People**, find yourself (the person with your recent events),
   copy the **distinct ID**, and add a filter **distinct ID ≠ that value**.
3. Turn on **"Filter out internal and test users"** by default for new insights.

### 6. Privacy settings worth turning on
- **Settings → Project → Discard client IP data**: on. You don't need people's IPs.
- **Session replay** stays off (Loopee turns it off in code). If you ever turn it on,
  keep "Mask all inputs" and "Mask all text" on, because captions and scripts are
  your users' private work.
- Add a line to your privacy policy: "We use PostHog to understand how Loopee is used.
  We don't record what you type."

---

## Part 2. What Loopee sends

| Event | When it's sent |
|---|---|
| `$pageview` | Each page someone opens (sent by PostHog itself) |
| `$pageleave` | When they leave a page (shows time on page) |
| `signed_up` | The first sign-in of a brand-new account |
| `brand_created` | A brand is added |
| `piece_created` | A piece of content is created (including imported ones) |
| `post_scheduled` | A piece gets a publish date for the first time |
| `post_marked_posted` | A piece is moved to Posted |
| `post_skipped` | A piece is skipped |
| `calendar_imported` | A file import finished (with `pieces`, how many) |
| `notifications_enabled` | Someone turned on reminders on a device |
| `feedback_sent` | A message from Profile → Help and feedback (see Part 6) |

People are identified by their Loopee account id only, never their email or name.

---

## Part 3. The five insights to build

All of these start the same way: left menu **Product analytics → + New insight**
(or the big **+ New** button), then pick the type at the top.

### 1. Activation funnel: "Where do new people drop off?"
1. New insight → **Funnel**.
2. Add steps in this order (click **+ Add step** for each):
   1. `signed_up`
   2. `brand_created`
   3. `piece_created`
   4. `post_scheduled`
3. Set **Conversion window** to **7 days** (people who do all steps within a week).
4. Date range at the top: **Last 30 days**.
5. Click **Save**, name it "Activation funnel".

**How to read it:** each bar shows the % who reached that step. The biggest drop is
your biggest problem. For example, if 80% make a brand but only 30% make a piece,
the brand-to-piece moment needs work (a clearer "Make your first piece" step).
Click a bar, then **View persons**, to see exactly who dropped off.

### 2. Retention: "Do people come back?"
1. New insight → **Retention**.
2. **Cohortizing event** ("Performed event for the first time"): `signed_up`.
3. **Returning event**: `$pageview` (any visit) or, stricter, `piece_created`
   (they came back *and* worked).
4. Period: **Week**. Date range: **Last 8 weeks**.
5. Save as "Weekly retention".

**How to read it:** each row is a group of people who signed up the same week. The
columns show what % came back in week 1, 2, 3… A curve that flattens out (say, 25%
still active in week 4 onward) means Loopee is sticky for those people. A curve that
falls to nearly 0 means people try it and leave.

### 3. Active users: "How many people use it?"
1. New insight → **Trends**.
2. Series: `$pageview`. Change **Total count** to **Unique users**.
3. Click **+ Add graph series** and add the same event again, set to
   **Weekly active users**.
4. Interval **Day**, date range **Last 30 days**. Save as "Active users".

### 4. Habit: "Are people actually posting?"
1. New insight → **Trends**.
2. Series: `post_marked_posted`, **Total count**. Interval **Week**.
3. Add a second series `post_scheduled`.
4. Save as "Posting habit". If "scheduled" climbs but "posted" doesn't, people plan
   but don't follow through: a good reason for the Monday and Friday nudges.

### 5. Feature use: "Which features matter?"
1. New insight → **Trends**, **Unique users**, interval **Week**.
2. Add series: `calendar_imported`, `notifications_enabled`, `post_skipped`.
3. Save as "Feature use".

---

## Part 4. Put them on one dashboard

1. Left menu **Dashboards → + New dashboard**, name it "Loopee health".
2. Open each saved insight, click **Add to dashboard** (or the `…` menu), pick
   "Loopee health".
3. On the dashboard, click **…→ Subscribe** (or **Share → Subscriptions**) and choose
   a **weekly email**. PostHog then sends you the numbers every Monday.

A good weekly routine, 10 minutes:
1. **Active users:** going up or down?
2. **Activation funnel:** did last week's change move the weakest step?
3. **Retention:** is the newest cohort's week-1 return better than older ones?
4. Pick **one** thing to improve this week.

---

## Part 5. Useful extras

- **People**: search a person (by id) to see their timeline of events. Good when a
  user reports a problem.
- **Breakdowns**: in any Trends insight, click **Breakdown** and choose
  `$device_type` or `$browser` to compare phone vs desktop, or iPhone vs Android.
- **Cohorts** (left menu **People → Cohorts**): save a group like "made 5+ pieces"
  and compare them with everyone else.
- **Alerts**: open an insight, **… → Alerts**, and get emailed if, say, daily active
  users drop below a number.
- **Surveys** (optional, later): ask one question inside Loopee, like "What almost
  stopped you from using Loopee?". Needs a small code change; ask before turning on.

---

## Part 6. Reading feedback from users

People send messages from **Profile → Help and feedback**. Each one arrives in PostHog
as a `feedback_sent` event with:

| Property | What it holds |
|---|---|
| `feedback_type` | `problem`, `idea`, `question` or `other` |
| `message` | What they wrote |
| `page` | The page they were on, like `/calendar` |
| `reply_to` | Their email, only if they ticked "You can reply to me" |

PostHog also adds their browser, device and country automatically.

### See the messages as a list
1. Left menu **Activity** (or **Events**).
2. Click the event filter and choose **`feedback_sent`**.
3. Click **Configure columns** (or the columns icon) and add the properties
   `feedback_type`, `message`, `page` and `reply_to`. PostHog remembers the columns.
4. Click **Save as view** (or bookmark the page) and name it "Feedback inbox".
5. Click any row to open it, then **View person** to see everything that person did
   before sending it. Very useful for bug reports.

### Count them by type
1. New insight → **Trends**, event `feedback_sent`, **Total count**, interval **Week**.
2. **Breakdown** by `feedback_type`. Add it to the "Loopee health" dashboard.

### Get told when one arrives
1. Left menu **Data pipelines** (sometimes **Destinations**) → **+ New destination**.
2. Pick **Slack** (or **Discord**, or **Webhook**), connect it, and set the filter to
   event `feedback_sent`.
3. Use a message like: `New {event.properties.feedback_type}: {event.properties.message}`.
   PostHog then posts every new message to your channel.
   Without Slack, check the Feedback inbox view a couple of times a week.

### Replying
If `reply_to` is filled in, email the person from your own inbox. If someone's ad
blocker stops the form, it offers to send the message by email instead, so some
feedback will arrive straight in your Gmail rather than PostHog.

---

## If something looks wrong

| You see | Likely cause |
|---|---|
| No events at all | Key missing on Vercel, or not redeployed |
| Only `$pageview`, no `piece_created` | Old version still cached: reload the app twice |
| Numbers jump when you test | Internal-user filter not set up (Part 1, step 5) |
| Fewer users than expected | Ad blockers block analytics for some people. That's normal (often 10-30%) |
