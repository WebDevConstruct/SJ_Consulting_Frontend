import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email ?? "").trim().toLowerCase();

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "A valid email address is required." },
        { status: 400 },
      );
    }

    const origin = request.headers.get("origin");

    if (!origin) {
      return NextResponse.json(
        { error: "Unable to determine the application origin." },
        { status: 400 },
      );
    }

    const supabase = await createClient();

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${origin}/update-password`,
    });

    if (error) {
      return NextResponse.json(
        { error: "Unable to send the password reset email." },
        { status: 400 },
      );
    }

    return NextResponse.json({
      message:
        "If an account exists for this email, a password reset link has been sent.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to send the password reset email." },
      { status: 500 },
    );
  }
}