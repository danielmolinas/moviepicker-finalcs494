import { createClient } from "@supabase/supabase-js"
import { connection } from "next/server"

export async function GET() {
  await connection()

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

  if (!url || !key) {
    return Response.json({ database: "not configuired" }, {status: 503})
  }

  const supabase = createClient(url, key)
  const { data, error } = await supabase
    .from("stage2_health")
    .select("id")
    .eq("id", 1)
    .maybeSingle()

  if (error || !data) {
    return Response.json({ database: "unavailable"}, { status: 503 })
  }

  return Response.json({ database: "ok"})
}