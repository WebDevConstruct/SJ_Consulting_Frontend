"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type ApproveConsentResponse = {
  status: "approved" | "already_approved";
  user_verified: boolean;
};

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export async function approveConsent(
  formData: FormData,
): Promise<void> {
  const token = formData.get("token");
  const guardianFullName = formData.get("guardian_full_name");
  const relationship = formData.get("relationship");
  const consent = formData.get("consent");

  if (
    !isNonEmptyString(token) ||
    !isNonEmptyString(guardianFullName) ||
    !isNonEmptyString(relationship) ||
    consent !== "on"
  ) {
     redirect(`/guardian-consent?token=${token}&error=invalid`);
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc("approve_guardian_consent", {
    p_token: token,
    p_guardian_full_name: guardianFullName,
    p_relationship: relationship,
  });

  if (error || !data) {
    redirect(`/guardian-consent?token=${token}&error=failed`);
   
  }

  const result = data as ApproveConsentResponse;

  if (result.status === "already_approved") {
    redirect(`/guardian-consent?token=${token}&status=already-approved`);
  }

  if (result.status !== "approved" || result.user_verified !== true) {
    redirect(`/guardian-consent?token=${token}&error=failed`);
  }

  redirect(`/guardian-consent?token=${token}&status=approved`);
}