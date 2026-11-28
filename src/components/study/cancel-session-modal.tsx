"use client";

import { AlertTriangle, Loader2 } from "lucide-react";

type SessionKind = "solo" | "peer" | "multiplayer";

interface CancelSessionModalProps {
  open: boolean;
  sessionKind: SessionKind;
  isCanceling: boolean;
  onCancel: () => void;
  onContinue: () => void;
}

export function CancelSessionModal({
  open,
  sessionKind,
  isCanceling,
  onCancel,
  onContinue,
}: CancelSessionModalProps) {
  if (!open) return null;

  const isPeer = sessionKind === "peer";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-session-title"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-5"
    >
      <div className="w-full max-w-sm rounded-xl border border-paper-line bg-paper p-6 shadow-xl dark:border-ink-line dark:bg-ink-surface sm:p-7">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-950/40">
            <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
          </div>

          <div>
            <h2
              id="cancel-session-title"
              className="font-display text-[20px] leading-tight text-current"
            >
              Cancel this session?
            </h2>

            <p className="mt-2 text-[14px] leading-relaxed text-current/70">
              {isPeer
                ? "If you cancel, this Peer session will end for both you and your opponent. Your opponent will be notified immediately."
                : "If you cancel, this Solo session will end immediately. Your progress and answers will not be submitted."}
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-sm border border-paper-line bg-paper-soft p-3 text-[12.5px] leading-relaxed text-current/65 dark:border-ink-line dark:bg-ink-soft">
          {isPeer
            ? "This session will be recorded as canceled for you and forfeited for your opponent. It will not count as a win or loss."
            : "This session will be recorded as canceled. It will not count as completed, won, or lost."}
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isCanceling}
            className="focus-gold flex w-full items-center justify-center gap-2 rounded-sm border border-red-500 bg-red-500 px-5 py-3 text-[14px] font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isCanceling ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Canceling…
              </>
            ) : (
              "Yes, cancel session"
            )}
          </button>

          <button
            type="button"
            onClick={onContinue}
            disabled={isCanceling}
            className="focus-gold w-full rounded-sm border border-paper-line bg-transparent px-5 py-3 text-[14px] font-medium text-current/75 transition-colors hover:border-current/30 disabled:cursor-not-allowed disabled:opacity-60 dark:border-ink-line"
          >
            Keep playing
          </button>
        </div>
      </div>
    </div>
  );
}