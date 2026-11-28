# "Save to Loopee" for iPhone

iPhones don't list web apps in the share sheet, so Loopee uses a Shortcut instead.
You build it **once** on your iPhone and share its iCloud link. Everyone else just
taps the link, adds it, and pastes their own share key.

## Before you start (once, on the server)

1. In Supabase → SQL Editor, run `supabase/migrations/0007_share_keys.sql`.
2. Deploy the function:

   ```bash
   supabase functions deploy save-shared --no-verify-jwt
   ```

3. Deploy the app, open **Profile → Share from iPhone**, tap **Make my share key**
   and copy it. You'll paste it into the Shortcut below.

## Build the Shortcut (on your iPhone, in the Shortcuts app)

1. Tap **+** to make a new shortcut. Name it **Save to Loopee** and pick an icon.
2. Tap the **ⓘ** (details) button:
   - Turn on **Show in Share Sheet**.
   - Set what it receives to **Images, Safari web pages, Text and URLs** (turn the rest off).
   - Set "If there's no input" to **Get Clipboard**. Then it also works from the home
     screen with a link you've copied.
3. Add these actions, in order. Shortcuts often fills an action's input with the
   previous result by itself. Whenever an action below says *Shortcut Input*, tap its
   input and pick **Shortcut Input**.

   | # | Action | Set it to |
   |---|---|---|
   | 1 | **Text** | paste your share key (starts with `lp_`) |
   | 2 | **Set Variable** | name it `Key` |
   | 3 | **Get Text from Input** | input: *Shortcut Input* |
   | 4 | **Set Variable** | name it `Shared` |
   | 5 | **Get Contents of URL** | see below |
   | 6 | **Show Notification** | only *Contents of URL* (delete the "Hello World" text) |

   For **Get Contents of URL** (action 5):
   - URL: `https://xxmcfksyxwpaeiochmgm.supabase.co/functions/v1/save-shared`
   - Tap the **›** arrow. Method: **POST**. Request Body: **Form**.
   - Add two **Text** fields. For each value, tap it, then **Select Variable** above the
     keyboard, and pick the variable (an orange chip, not typed words):
     - `key`: the **Key** variable
     - `text`: the **Shared** variable

   **Optional: pictures.** Add these between actions 4 and 5. The **If** matters: without
   it, sharing a plain link stops the shortcut with "There was a problem running the shortcut".
   - **Get Images from Input** (input: *Shortcut Input*)
   - **If** *Images* **has any value**
     - **Resize Image**: *Images* to width **1200**, height **Auto**
     - **Convert Image** to **JPEG**
     - **Set Variable** `Pictures`
   - **End If**

   Then add a third field to Get Contents of URL: **File**, key `media`, value: the
   **Pictures** variable.

4. Tap **Done**. Try it: open TikTok, Instagram or Safari, tap **Share → Save to Loopee**.
   You should see **"Saved to Loopee ✓"**. Open Loopee and it's in Ideas.

## Share it with others

1. Open the shortcut, then **ⓘ → Set Up** (or the "Import Questions" setting,
   depending on your iOS version). Add a question for the **Text** action (action 1):
   *"Paste your Loopee share key (Profile → Share from iPhone)"*. Then delete your own
   key from that Text action, so it isn't shared.
2. Tap the share icon → **Copy iCloud Link**.
3. Put that link in the app's settings as `VITE_SHORTCUT_URL` (in `.env.local`, and in
   Vercel → Project → Settings → Environment Variables), then redeploy. Profile then
   shows a **Get the Shortcut** button.

## What the messages mean

| Message | What to do |
|---|---|
| Saved to Loopee ✓ | Done. |
| Add your Loopee share key… | The key is missing or mistyped. Copy a new one from Profile. |
| That share key isn't valid any more | It was replaced or turned off. Make a new one in Profile and paste it into the Shortcut. |
| Those pictures were too big | Check the Resize Image step is set to 1200. |
| Nothing to save | The app shared nothing Loopee can use. Try sharing the link instead. |

A share key can only **add** ideas. It can't read, change or delete anything. Each
person has one key; making a new one stops the old one, and **Turn off** removes it.
