import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      const result = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
      const profile = result.data as { role: string } | null;
      const role = profile?.role ?? "shipper";
      const dest = role === "admin" ? "/admin" : role === "driver" ? "/driver" : "/shipper";
      return NextResponse.redirect(`${origin}${dest}`);
    }
  }

  return NextResponse.redirect(`${origin}/auth/login?error=auth_failed`);
}
