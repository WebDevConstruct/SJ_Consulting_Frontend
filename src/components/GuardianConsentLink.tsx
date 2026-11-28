"use client";

import { Copy, ShieldAlert } from "lucide-react";
import { useGuardianConsentLink }  from "../hooks/use-guardian-consent-link";
import { useStatusToast } from "@/components/ui/status-toast";

export function GuardianConsentNotice() {
  const { consentLink, loading, error } = useGuardianConsentLink();
  const { showToast } = useStatusToast();

  if (loading) {
    return (
      <div className="h-[132px] animate-pulse rounded-sm bg-current/5" />
    );
  }

  if (error) {
    return (
      <div className="rounded-sm border border-red-300 bg-red-50 p-4 dark:border-red-800 dark:bg-red-950/30">
        <p className="text-[13.5px] text-red-700 dark:text-red-300">
          Unable to load your guardian-consent link.
        </p>
      </div>
    );
  }

  if (!consentLink) {
    return null;
  }

  const expiresAt = new Date(consentLink.expires_at);
  const hoursRemaining = Math.max(
    0,
    Math.ceil((expiresAt.getTime() - Date.now()) / (1000 * 60 * 60))
  );

  async function copyLink() {
    await navigator.clipboard.writeText(consentLink?.consent_url || "");
    showToast({
      kind: "success",
      title : "Link Retrieval",
      message: "Guardian consent link copied.",
    });
  }

  return (
    <section className="rounded-sm border border-gold-400/40 bg-gold-400/5 p-5">
      <div className="flex items-start gap-3">
        <ShieldAlert className="mt-0.5 h-5 w-5 text-gold-600 dark:text-gold-300" />

        <div>
          <h2 className="font-display text-[16px]">
            Guardian consent required
          </h2>

          <p className="mt-1 text-[13px] leading-relaxed text-current/60">
            Share this secure link with your parent or guardian. It expires in{" "}
            <strong>{hoursRemaining} hours</strong>.
          </p>

          <p className="mt-3 break-all rounded-sm bg-current/5 p-3 text-[13px]">
            {consentLink.consent_url}
          </p>

          <button
            type="button"
            onClick={copyLink}
            className="mt-3 inline-flex items-center gap-2 rounded-sm border border-current/15 px-3 py-2 text-[13px] font-medium transition hover:bg-current/5"
          >
            <Copy className="h-4 w-4" />
            Copy consent link
          </button>

          <p className="mt-3 text-[12.5px] text-current/50">
            Deadline: {expiresAt.toLocaleString()}. After it expires, request a
            new consent link.
          </p>
        </div>
      </div>
    </section>
  );
}