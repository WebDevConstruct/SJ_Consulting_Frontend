"use client";

import { useEffect, useState } from "react";
import { createClient } from "@lib/supabase/client";

type GuardianConsentLink = {
  consent_url: string;
  expires_at: string;
};

export function useGuardianConsentLink() {
  const [supabase] = useState(() => createClient());

  const [consentLink, setConsentLink] =
    useState<GuardianConsentLink | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadConsentLink() {
      setLoading(true);
      setError(null);

      const { data, error: rpcError } = await supabase.rpc(
        "get_my_guardian_consent_link"
      );

      if (cancelled) {
        return;
      }

      if (rpcError) {
        setError(rpcError.message);
        setConsentLink(null);
      } else {
        setConsentLink(data?.[0] ?? null);
      }

      if (!cancelled) {
        setLoading(false);
      }
    }

    void loadConsentLink();

    return () => {
      cancelled = true;
    };
  }, [supabase]);

  return {
    consentLink,
    loading,
    error,
  };
}