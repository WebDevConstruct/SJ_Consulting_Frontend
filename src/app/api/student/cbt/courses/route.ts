import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type AccountVerification = {
  current_college?: string | null;
  current_faculty?: string | null;
  current_department?: string | null;
  current_level?: string | null;
};

type CourseRow = {
  id: string;
  course_code: string | null;
  course_title: string | null;
  objective: string | null;
  short_description?: string | null;
  college_name: string | null;
  price_amount: number | null;
  price_currency: string | null;
  offering: {
    id: string;
    faculty_name: string | null;
    department_name: string | null;
    level: string | null;
  } | null;
};

type AccessRow = {
  course_id: string;
  padlock: boolean;
};

type PaymentRequestRow = {
  id: string;
  course_id: string;
  status:
    | "pending_payment"
    | "payment_claimed"
    | "receipt_sent"
    | "approved"
    | "rejected"
    | "cancelled"
    | "expired";
  claimed_at: string | null;
  receipt_sent_at: string | null;
  approved_at: string | null;
  rejected_at: string | null;
  expires_at: string | null;
  admin_note: string | null;
  created_at: string;
  updated_at: string;
};

type MultiplayerRow = {
  id: string;
  course_id: string;
  title: string | null;
  starts_at: string | null;
  created_by: string | null;
  current_participant:
    | { status: string }[]
    | { status: string }
    | null;
};

const ACTIVE_PAYMENT_STATUSES = [
  "pending_payment",
  "payment_claimed",
  "receipt_sent",
] as const;

export async function GET() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: "You must be signed in." },
      { status: 401 },
    );
  }

  const verification = (user.user_metadata?.account_verification ??
    {}) as AccountVerification;


  const college = verification.current_college?.trim().toLowerCase();
  const faculty = verification.current_faculty?.trim().toLowerCase();
  const department = verification.current_department?.trim().toLowerCase();
  const level = verification.current_level?.trim().toLowerCase();

  if (!college || !faculty || !department || !level) {
    return NextResponse.json({
      student: null,
      courses: [],
      multiplayer_session: null,
    });
  }

const { data: eligibleOfferings, error: offeringsError } =
  await supabase
    .from("course_offerings")
    .select("course_id")
    .eq("is_active", true)
    .ilike("faculty_name", faculty)
    .ilike("department_name", department)
    .ilike("level", level);

if (offeringsError) {
  return NextResponse.json(
    { error: offeringsError.message },
    { status: 500 },
  );
}

const courseIds = (eligibleOfferings ?? [])
  .map((offering) => offering.course_id)
  .filter((courseId): courseId is string => Boolean(courseId));

let courses: CourseRow[] = [];

if (courseIds.length > 0) {
  const { data: courseRows, error: coursesError } = await supabase
    .from("courses")
    .select(
      `
      id,
      course_code,
      course_title,
      objective,
      short_description,
      college_name,
      price_amount,
      price_currency,
      offering:course_offerings(
        id,
        faculty_name,
        department_name,
        level
      )
    `,
    )
    .eq("status", "published")
    .in("id", courseIds)
    .returns<CourseRow[]>();

  if (coursesError) {
    return NextResponse.json(
      { error: coursesError.message },
      { status: 500 },
    );
  }

  courses = courseRows ?? [];
}

 // const courseIds = (courses ?? []).map((course) => course.id);

  const { data: accessRows, error: accessError } = await supabase
    .from("course_access")
    .select("course_id, padlock")
    .eq("user_id", user.id);

  if (accessError) {
    return NextResponse.json(
      { error: accessError.message },
      { status: 500 },
    );
  }

  const accessByCourseId = new Map(
    (accessRows ?? []).map((row) => [row.course_id, row.padlock]),
  );

  let paymentRequests: PaymentRequestRow[] = [];

  if (courseIds.length > 0) {
    const { data: paymentRows, error: paymentError } = await supabase
      .from("course_payment_requests")
      .select(
        `
        id,
        course_id,
        status,
        claimed_at,
        receipt_sent_at,
        approved_at,
        rejected_at,
        expires_at,
        admin_note,
        created_at,
        updated_at
      `,
      )
      .eq("user_id", user.id)
      .in("course_id", courseIds)
      .in(
        "status",
        ACTIVE_PAYMENT_STATUSES as unknown as string[],
      )
      .order("created_at", { ascending: false });

    if (paymentError) {
      return NextResponse.json(
        { error: paymentError.message },
        { status: 500 },
      );
    }

    paymentRequests = (paymentRows ?? []) as PaymentRequestRow[];
  }

  const latestPaymentByCourseId = new Map<
    string,
    PaymentRequestRow
  >();

  for (const paymentRequest of paymentRequests) {
    const existing = latestPaymentByCourseId.get(
      paymentRequest.course_id,
    );

    if (!existing) {
      latestPaymentByCourseId.set(
        paymentRequest.course_id,
        paymentRequest,
      );
    }
  }

  const normalizedCourses = (courses ?? []).map((course) => {
    const padlock = accessByCourseId.get(course.id);
    const isLocked = padlock !== false;

    const paymentRequest = latestPaymentByCourseId.get(course.id);

    return {
      id: course.id,
      offering_id: course.offering?.id ?? "",
      course_code: course.course_code ?? "",
      course_title: course.course_title ?? "",
      objective: course.objective ?? "",
      short_description: course.short_description ?? "",
      college_name: course.college_name ?? "",
      faculty_name: course.offering?.faculty_name ?? "",
      department_name: course.offering?.department_name ?? "",
      level: course.offering?.level ?? "",
      price_amount: course.price_amount,
      price_currency: course.price_currency ?? "NGN",
      access_status: isLocked ? "locked" : "unlocked",
      payment_status: isLocked
        ? paymentRequest?.status ?? null
        : null,
      payment_request_id: isLocked
        ? paymentRequest?.id ?? null
        : null,
    };
  });

  let multiplayerSession = null;

  if (courseIds.length > 0) {
    const { data: multiplayerRows, error: multiplayerError } =
      await supabase
        .from("cbt_sessions")
        .select(
          `
          id,
          course_id,
          title,
          starts_at,
          created_by,
          current_participant:cbt_session_participants(
            status
          )
        `,
        )
        .eq("kind", "multiplayer")
        .in("course_id", courseIds)
        .eq("cbt_session_participants.user_id", user.id)
        .eq("cbt_session_participants.status", "invited")
        .limit(1)
        .returns<MultiplayerRow[]>();

    if (!multiplayerError && multiplayerRows?.[0]) {
      const multiplayerRow = multiplayerRows[0];

      const participant = Array.isArray(
        multiplayerRow.current_participant,
      )
        ? multiplayerRow.current_participant[0]
        : multiplayerRow.current_participant;

      if (participant?.status === "invited") {
        const { data: host } = await supabase
          .from("users")
          .select("full_name")
          .eq("id", multiplayerRow.created_by ?? "")
          .maybeSingle();

        multiplayerSession = {
          id: multiplayerRow.id,
          course_id: multiplayerRow.course_id,
          title:
            multiplayerRow.title ?? "Multiplayer CBT session",
          host_name: host?.full_name ?? "Your host",
          starts_at: multiplayerRow.starts_at,
          invitation_status: "invited",
        };
      }
    }
  }

  return NextResponse.json({
    student: {
      id: user.id,
      full_name:
        user.user_metadata?.full_name ??
        user.user_metadata?.name ??
        "Student",
      current_college: verification.current_college ?? null,
      current_faculty: verification.current_faculty ?? null,
      current_department:
        verification.current_department ?? null,
      current_level: verification.current_level ?? null,
    },
    courses: normalizedCourses,
    multiplayer_session: multiplayerSession,
  });
}