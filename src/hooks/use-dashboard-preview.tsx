"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { DashboardPreview } from "@/lib/dashboard-types";

type DashboardPreviewResponse = {
  summary: DashboardPreview["summary"];
  recent_sessions: DashboardPreview["recent_sessions"];
  leaderboard: DashboardPreview["leaderboard"];
};

type UseDashboardPreviewResult = {
  preview: DashboardPreview | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

function isDashboardPreviewResponse(
  value: unknown
): value is DashboardPreviewResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const response = value as Partial<DashboardPreviewResponse>;

  return (
    typeof response.summary === "object" &&
    response.summary !== null &&
    Array.isArray(response.recent_sessions) &&
    Array.isArray(response.leaderboard)
  );
}

export function useDashboardPreview(): UseDashboardPreviewResult {
  const [supabase] = useState(() => createClient());

  const [preview, setPreview] = useState<DashboardPreview | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  async function loadPreview(): Promise<void> {
    setLoading(true);
    setError(null);

    try {
      const { data, error: rpcError } = await supabase
        .rpc("get_dashboard_preview", {
          p_session_limit: 3,
          p_leaderboard_limit: 5,
        })
        .overrideTypes<DashboardPreviewResponse>();


      if (rpcError) {
        setError(rpcError.message);
        setPreview(null);
        return;
      }

      if (!isDashboardPreviewResponse(data)) {
        setError("Unable to load your dashboard preview.");
        setPreview(null);
        return;
      }

      setPreview({
        summary: data.summary,
        recent_sessions: data.recent_sessions,
        leaderboard: data.leaderboard,
      });
    } catch {
      setError("Unable to load your dashboard preview.");
      setPreview(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function run() {
      
      await loadPreview();
    }
if(cancelled) return;
    void run();

    return () => {
      cancelled = true;
    };
  }, [supabase]);

  async function refresh(): Promise<void> {
    
    await loadPreview();
  }

  return {
    preview,
    loading,
    error,
    refresh,
  };
}