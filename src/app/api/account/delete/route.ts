import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

export async function POST() {
  const cookieStore = await cookies();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Cookie writes may fail in Server Components; safe here.
          }
        }
      }
    }
  );

  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json(
      { error: "You must be signed in to delete your account." },
      { status: 401 }
    );
  }

  const { error } = await supabase.rpc("delete_own_account");

  if (error) {
    console.error("Account deletion failed:", error);

    return NextResponse.json(
      {
        error:
          error.message === "AUTHENTICATION_REQUIRED"
            ? "You must be signed in to delete your account."
            : error.message === "ACCOUNT_NOT_FOUND"
              ? "Account not found."
              : "Unable to delete your account. Please try again."
      },
      { status: 500 }
    );
  }

  await supabase.auth.signOut();

  return NextResponse.json(
    {
      success: true,
      message: "Your account has been permanently deleted."
    },
    { status: 200 }
  );
}