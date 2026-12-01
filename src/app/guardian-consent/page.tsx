
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { approveConsent } from "./action";


type ConsentStatus = "pending" | "approved" | "rejected";

type ParentConsentPreview = {
  status: ConsentStatus;
  student_name: string;
  relationship: string;
};

type GetConsentResponse = {
  data: ParentConsentPreview | null;
  error: string | null;
};

type ApproveConsentResponse = {
  status: "approved" | "already_approved";
  user_verified: boolean;
};

type PageState =
  | {
      state: "invalid";
    }
  | {
      state: "expired";
    }
  | {
      state: "already_approved";
      studentName: string;
    }
  | {
      state: "approved";
      studentName: string;
    }
  | {
      state: "pending";
      token: string;
      studentName: string;
      relationship: string;
    };

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isValidConsentStatus(value: unknown): value is ConsentStatus {
  return (
    value === "pending" ||
    value === "approved" ||
    value === "rejected"
  );
}

async function getConsentRequest(
  supabase: SupabaseClient,
  token: string
): Promise<ParentConsentPreview | null> {
  const { data, error } = await supabase.rpc(
    "get_guardian_consent_by_token",
    {
      p_token: token,
    }
  );

  if (error || !data) {
   console.error(error);
    return null;
  }

  const consent = data as GetConsentResponse["data"];
 
  if (
    !consent ||
    !isValidConsentStatus(consent.status) ||
    !isNonEmptyString(consent.student_name) ||
    !isNonEmptyString(consent.relationship)
  ) {
    return null;
  }

  return consent;
}



export default async function ParentConsentPage({
  searchParams,
}: {
  searchParams: Promise<{
    token?: string;
    status?: string;
    error?: string;
  }>;
}) {
  const { token, status, error } = await searchParams;

  const supabase = await createClient();

  if (isNonEmptyString(token) === false) {
    return <InvalidConsentScreen />;
  }


  const consent = await getConsentRequest(supabase, token);


  if (!consent ) {
    return <ExpiredConsentScreen />;
  }

  const studentName = consent.student_name;

  if (consent?.status === "approved" || status === "approved") {
    return <ApprovedConsentScreen studentName={studentName} />;
  }

  if (status === "already-approved") {
    return <AlreadyApprovedConsentScreen studentName={studentName} />;
  }

  if (error) {
    return <ConsentErrorScreen studentName={studentName} error={error} />;
  }

  if (consent.status !== "pending") {
    return <AlreadyApprovedConsentScreen studentName={studentName} />;
  }





  return (
    <PendingConsentScreen
      token={token}
      studentName={studentName}
      relationship={consent.relationship}
      action  = {approveConsent}
    />
  );
}

function InvalidConsentScreen() {
  return (
    <ConsentScreen
      title="Invalid consent link"
      description="This guardian consent link is invalid or incomplete."
    />
  );
}

function ExpiredConsentScreen() {
  return (
    <ConsentScreen
      title="Link expired"
      description="This guardian consent link is invalid or has expired. Please ask the student to request a new link."
    />
  );
}

function ApprovedConsentScreen({
  studentName,
}: {
  studentName: string;
}) {
  return (
    <ConsentScreen
      title="Consent approved"
      description={`You have approved platform access for ${studentName}. They now have full access to SJ EduHub.`}
      tone="success"
    />
  );
}

function AlreadyApprovedConsentScreen({
  studentName,
}: {
  studentName: string;
}) {
  return (
    <ConsentScreen
      title="Consent already approved"
      description={`You have already approved access for ${studentName}.`}
      tone="success"
    />
  );
}

function ConsentErrorScreen({
  studentName,
  error,
}: {
  studentName: string;
  error: string;
}) {
  const message =
    error === "expired"
      ? "This consent link has expired. Please request a new link."
      : error === "invalid"
        ? "This consent link is invalid."
        : "We could not complete the consent approval. Please try again.";

  return (
    <ConsentScreen
      title="Consent could not be completed"
      description={message}
      studentName={studentName}
      tone="error"
    />
  );
}

async function PendingConsentScreen({
  token,
  studentName,
  relationship,
action
}: {
  token: string;
  studentName: string;
  relationship: string;
   action : (formData : FormData)=> Promise<void>
}) {
  
  return (
    
    <main className="flex min-h-screen items-center justify-center bg-paper-soft p-6 dark:bg-ink-soft">
      <form action={action}
       
        className="w-full max-w-md rounded-sm border border-paper-line bg-paper p-8 dark:border-ink-line dark:bg-ink-surface sm:p-10"
      >
        <input type="hidden" name="token" value={token} />

        <div className="h-[2px] w-10 bg-gold-metal" />

        <h1 className="mt-5 font-display text-[28px] leading-tight sm:text-[32px]">
          Guardian consent
        </h1>

        <p className="mt-3 text-[14.5px] leading-relaxed text-current/60">
          You are approving platform access for{" "}
          <strong>{studentName}</strong>.
        </p>

        <p className="mt-2 text-[14.5px] leading-relaxed text-current/60">
          Relationship: <strong>{relationship}</strong>
        </p>

        <div className="mt-8 flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="guardian_full_name"
              className="text-base font-medium text-current/80"
            >
              Your full name
            </label>

            <input
              id="guardian_full_name"
              name="guardian_full_name"
              type="text"
              autoComplete="name"
              required
              minLength={2}
              placeholder="e.g. Mrs. Adebayo"
              className="focus-gold rounded-sm border border-paper-line bg-paper px-4 py-3 text-[16px] text-current placeholder:text-current/35 dark:border-ink-line dark:bg-ink-surface"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="relationship"
              className="text-base font-medium text-current/80"
            >
              Relationship to student
            </label>

            <select
              id="relationship"
              name="relationship"
              required
              defaultValue={relationship}
              className="focus-gold rounded-sm border border-paper-line bg-paper px-4 py-3 text-[16px] text-current dark:border-ink-line dark:bg-ink-surface"
            >
              <option value="parent">Parent</option>
              <option value="legal_guardian">Legal guardian</option>
              <option value="older_sibling">Older sibling</option>
              <option value="other">Other guardian</option>
            </select>
          </div>

          <label className="flex items-start gap-3 text-[14.5px] leading-relaxed text-current/75">
            <input
              type="checkbox"
              name="consent"
              value="on"
              required
              className="mt-1"
            />

            <span>
              I confirm that I am the parent or legal guardian of{" "}
              <strong>{studentName}</strong> and I consent to their use of SJ
              EduHub.
            </span>
          </label>

          <button
            type="submit"
            className="focus-gold mt-2 rounded-sm border border-gold-400 bg-gold-metal-soft px-6 py-3.5 text-[14.5px] font-semibold text-ink shadow-gold transition-transform hover:scale-[1.01]"
          >
            Approve access
          </button>
        </div>
      </form>
    </main>
  );
}

function ConsentScreen({
  title,
  description,
  studentName,
  tone = "neutral",
}: {
  title: string;
  description: string;
  studentName?: string;
  tone?: "neutral" | "success" | "error";
}) {
  const toneClasses =
    tone === "success"
      ? "border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30"
      : tone === "error"
        ? "border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-950/30"
        : "border-paper-line bg-paper dark:border-ink-line dark:bg-ink-surface";

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper-soft p-6 dark:bg-ink-soft">
      <div
        className={`w-full max-w-md rounded-xl border p-8 text-center ${toneClasses}`}
      >
        <h1 className="text-xl font-semibold text-current">{title}</h1>

        <p className="mt-3 text-[14.5px] leading-relaxed text-current/70">
          {description}
        </p>

        {studentName ? (
          <p className="mt-2 text-[14.5px] font-medium text-current">
            {studentName}
          </p>
        ) : null}
      </div>
    </main>
  );
}