"use client";

import Image from "next/image";
import { Trophy, User } from "lucide-react";
import { motion } from "framer-motion";

import type { DashboardPreview } from "@/lib/dashboard-types";

type LeaderboardPreviewProps = {
  preview: DashboardPreview | null;
  loading: boolean;
  error: string | null;
};

type LeaderboardEntry = {
  user_id: string;
  username: string;
  avatar_url: string | null;
  rank: number;
  total_points: number;
  sessions_completed: number;
  wins: number;
  is_current_user: boolean;
};

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";

const SUPABASE_STORAGE_PUBLIC_BASE = SUPABASE_URL
  ? `${SUPABASE_URL.replace(/\/$/, "")}/storage/v1/object/public/avatars/`
  : "";

function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function getAvatarUrl(value: string | null): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const avatarUrl = value.trim();

  if (avatarUrl.length === 0) {
    return null;
  }

  if (
    avatarUrl.startsWith("https://") ||
    avatarUrl.startsWith("http://")
  ) {
    return isValidHttpUrl(avatarUrl) ? avatarUrl : null;
  }

  if (!SUPABASE_STORAGE_PUBLIC_BASE) {
    return null;
  }

  const normalizedPath = avatarUrl.startsWith("/")
    ? avatarUrl
    : `/${avatarUrl}`;

  const resolvedUrl = `${SUPABASE_STORAGE_PUBLIC_BASE}${normalizedPath}`;

  return isValidHttpUrl(resolvedUrl) ? resolvedUrl : null;
}

function isLeaderboardEntry(value: unknown): value is LeaderboardEntry {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const entry = value as Partial<LeaderboardEntry>;

  return (
    typeof entry.user_id === "string" &&
    entry.user_id.trim().length > 0 &&
    typeof entry.username === "string" &&
    entry.username.trim().length > 0 &&
    (entry.avatar_url === null || typeof entry.avatar_url === "string") &&
    typeof entry.rank === "number" &&
    Number.isFinite(entry.rank) &&
    typeof entry.total_points === "number" &&
    Number.isFinite(entry.total_points) &&
    typeof entry.sessions_completed === "number" &&
    Number.isFinite(entry.sessions_completed) &&
    typeof entry.wins === "number" &&
    Number.isFinite(entry.wins) &&
    typeof entry.is_current_user === "boolean"
  );
}

function getLeaderboardEntries(
  preview: DashboardPreview | null,
): LeaderboardEntry[] {
  const entries = preview?.leaderboard ?? [];

  return entries.filter(isLeaderboardEntry);
}

export function LeaderboardPreview({
  preview,
  loading,
  error,
}: LeaderboardPreviewProps) {
  const entries = getLeaderboardEntries(preview);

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

      {loading ? (
        <ul className="mt-5 flex flex-col gap-3">
          {[...Array(5)].map((_, index) => (
            <li
              key={`leaderboard-skeleton-${index}`}
              className="h-10 animate-pulse rounded-sm bg-current/5"
            />
          ))}
        </ul>
      ) : error ? (
        <p className="mt-5 text-[13.5px] text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : entries.length === 0 ? (
        <p className="mt-5 text-[13.5px] text-current/55">
          No leaderboard activity yet. Complete a session to earn points.
        </p>
      ) : (
        <ul className="mt-5 flex flex-col gap-3">
          {entries.map((entry) => {
            const avatarUrl = getAvatarUrl(entry.avatar_url);
   
            return (
              <li
                key={entry.user_id}
                className={`flex items-center justify-between rounded-sm px-3 py-2 text-[13.5px] ${
                  entry.is_current_user
                    ? "border border-gold-400/40 bg-gold-400/5 font-medium"
                    : "text-current/70"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gold-300 bg-paper-soft dark:border-gold-700 dark:bg-ink-soft">
                    {avatarUrl ? (
                      <Image
                        src={avatarUrl}
                        alt={`${entry.username}'s profile avatar`}
                        width={40}
                        height={40}
                        className="h-10 w-10 rounded-full object-cover"
                        unoptimized
                      />
                    ) : (
                      <User
                        aria-hidden="true"
                        className="h-5 w-5 text-ink dark:text-paper-surface"
                      />
                    )}
                  </div>

                  <span>
                    {entry.rank}. {entry.username}
                    {entry.is_current_user ? " · You" : ""}
                  </span>
                </div>

                <span className="tabular-nums text-current/50">
                  {entry.total_points.toLocaleString()} pts
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </motion.div>
  );
}