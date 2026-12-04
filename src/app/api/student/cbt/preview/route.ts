import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

const DAILY_PREVIEW_LIMIT = 10;

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json(
        { error: "You must be signed in to start a preview." },
        { status: 401 },
      );
    }

    const body = await request.json().catch(() => null);

    const courseId =
      typeof body?.course_id === "string" ? body.course_id.trim() : "";

    if (!courseId) {
      return NextResponse.json(
        { error: "A course ID is required." },
        { status: 400 },
      );
    }

    const { data, error } = await supabase.rpc("start_course_preview", {
      p_course_id: courseId,
      p_daily_limit: DAILY_PREVIEW_LIMIT,
    });

    if (error) {
      const isLimitError = error.message
        .toLowerCase()
        .includes("daily free preview limit");

      return NextResponse.json(
        {
          error: isLimitError
            ? "You have used your 10 free preview questions for today."
            : error.message,
        },
        { status: isLimitError ? 429 : 400 },
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "This course is not available for preview." },
        { status: 404 },
      );
    }

    return NextResponse.json(data, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to start the course preview.",
      },
      { status: 500 },
    );
  }
}