// Supabase Edge Function: permanently deletes the signed-in person's account.
// Every Loopee table references auth.users with "on delete cascade", so deleting
// the user removes their brands, ideas, pieces, posts, reminders, key dates,
// profile, push subscriptions and sent-notification records in one go.
// Deploy with JWT checking on (the default): only the signed-in person can delete themselves.

import { createClient } from "npm:@supabase/supabase-js@2"

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
}
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } })

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS })
  if (req.method !== "POST") return json({ error: "Use POST." }, 405)

  const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "")
  if (!token) return json({ error: "Sign in first." }, 401)

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } })

  // who is asking: taken from their own token, never from the request body
  const { data, error } = await admin.auth.getUser(token)
  if (error || !data.user) return json({ error: "Your session has expired. Sign in again." }, 401)

  const { error: delError } = await admin.auth.admin.deleteUser(data.user.id)
  if (delError) return json({ error: "Your account couldn't be deleted. Try again." }, 500)

  return json({ deleted: true })
})
