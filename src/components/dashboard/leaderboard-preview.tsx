"use client";

import React, { useState, useEffect } from "react";
import { Trophy, User } from "lucide-react";
import { motion } from "framer-motion";
import type { DashboardPreview } from "@/lib/dashboard-types";
import { createClient } from "@/lib/supabase/client";
import { useStatusToast } from "@/components/ui/status-toast";
import Image from "next/image";

const supabase = createClient();
//const DEFAULT_AVATAR = "/default-avatar.png";

type LeaderboardPreviewProps = {
  preview: DashboardPreview | null;
  loading: boolean;
  error: string | null;
};

type LeaderboardEntry = {
  user_id: string;
  rank?: number;
  display_name?: string | null;
  total_points: number;
  is_current_user?: boolean;
  avatar_url?: string | null;
};

type PreparedLeaderboardEntry = LeaderboardEntry & {
  rank: number;
  avatar_url: string;
};

export function LeaderboardPreview({
  preview,
  loading,
  error,
}: LeaderboardPreviewProps) {
  const { showToast } = useStatusToast();

  const entries = (preview?.leaderboard ?? []) as LeaderboardEntry[];

  const [preparedEntries, setPreparedEntries] = useState<
    PreparedLeaderboardEntry[]
  >([]);
  const [preparingAvatars, setPreparingAvatars] = useState(false);

useEffect(() => {
  const prepared = entries.map((entry, index) => {
    let avatarUrl = ""

    if (entry?.avatar_url) {
      const { data } = supabase.storage
        .from("avatars")
        .getPublicUrl(entry.avatar_url);

      avatarUrl = data.publicUrl;
    }

    return {
      ...entry,
      rank: entry.rank ?? index + 1,
      avatar_url: avatarUrl,
    };
  });
function triggerFunc() {
  setPreparedEntries(prepared);
}
triggerFunc()
}, [entries]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.18 }}
      className="rounded-sm border border-paper-line bg-paper-soft p-7 dark:border-ink-line dark:bg-ink-surface"
    >
      <Trophy
        className="h-6 w-6 text-gold-500 dark:text-gold-300"
        strokeWidth={1.6}
      />

      <h2 className="mt-4 font-display text-[19px]">Leaderboard</h2>

      <p className="mt-2 text-[13px] leading-relaxed text-current/55">
        All-time CBT points from Solo, Peer, and Multiplayer sessions.
      </p>

      {loading || preparingAvatars ? (
        <ul className="mt-5 flex flex-col gap-3">
          {[...Array(5)].map((_, index) => (
            <li
              key={index}
              className="h-10 animate-pulse rounded-sm bg-current/5"
            />
          ))}
        </ul>
      ) : error ? (
        <p className="mt-5 text-[13.5px] text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : preparedEntries.length === 0 ? (
        <p className="mt-5 text-[13.5px] text-current/55">
          No leaderboard activity yet. Complete a session to earn points.
        </p>
      ) : (
        <ul className="mt-5 flex flex-col gap-3">
          {preparedEntries.map((entry) => (
            <li
              key={entry.user_id}
              className={`flex items-center justify-between rounded-sm px-3 py-2 text-[13.5px] ${
                entry.is_current_user
                  ? "border border-gold-400/40 bg-gold-400/5 font-medium"
                  : "text-current/70"
              }`}
            >
              <div className="flex items-center gap-3">
                {entry?.avatar_url?.length > 1 ? (
                <Image
                  className="h-10 w-10 rounded-full border border-white bg-slate-100 object-cover"
                  src={entry.avatar_url}
                  alt={entry.display_name ?? "User avatar"}
                  width={40}
                  height={40}
                />
                ) : (
 <div
 className="border border-gold-300 dark:bg-ink-soft 
  d w-[40px] h-10 rounded-full bg-paper-soft justify-end">
          <User className="h-10 w-10 p-3 text-ink dark:text-paper-surface"/>
          </div>
      
                                )}

                <span>
                  {entry.rank}. {entry.display_name ?? "Anonymous"}
                  {entry.is_current_user ? " · You" : ""}
                </span>
              </div>

              <span className="tabular-nums text-current/50">
                {entry.total_points.toLocaleString()} pts
              </span>
            </li>
          ))}
        </ul>
      )}
    </motion.div>
  );
}