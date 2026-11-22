"use client";

import { useEffect, useRef } from "react";
import { AlertTriangle, X } from "lucide-react";

type TerminateSessionModalProps = {
  isOpen: boolean;
  isHost: boolean;
  isTerminating: boolean;
  pendingQuestions: number;
  onClose: () => void;
  onConfirm: () => void;
};

export function TerminateSessionModal({
  isOpen,
  isHost,
  isTerminating,
  pendingQuestions,
  onClose,
  onConfirm,
}: TerminateSessionModalProps) {
  const confirmButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    confirmButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isTerminating) {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, isTerminating, onClose]);

  if (!isOpen) return null;

  const pendingText =
    pendingQuestions === 1
      ? "1 unanswered question"
      : `${pendingQuestions} unanswered questions`;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={() => {
        if (!isTerminating) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="terminate-session-title"
        aria-describedby="terminate-session-description"
        className="w-full max-w-md rounded-xl border border-red-200 bg-white p-6 shadow-2xl dark:border-red-900/50 dark:bg-slate-900"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 dark:bg-red-950/50">
              <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
            </div>

            <h2
              id="terminate-session-title"
              className="text-lg font-semibold text-slate-900 dark:text-white"
            >
              Terminate session?
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isTerminating}
            className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close termination confirmation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p
          id="terminate-session-description"
          className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300"
        >
          {isHost
            ? "You are about to terminate this CBT session for all participants. The session will end immediately and participants will be returned to the session summary."
            : "You are about to leave this CBT session. Your progress and responses will be saved for analysis."}
        </p>

        {pendingQuestions > 0 && (
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-900/50 dark:bg-amber-950/30">
            <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
              {pendingText} remaining
            </p>

            <p className="mt-1 text-[13px] leading-relaxed text-amber-700 dark:text-amber-400/80">
              Unresolved questions will be marked as incomplete and excluded
              from answered-question metrics. The analysis will still show
              completion rate, attempted questions, and time spent.
            </p>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={isTerminating}
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Continue session
          </button>

          <button
            type="button"
            ref={confirmButtonRef}
            onClick={onConfirm}
            disabled={isTerminating}
            className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isTerminating
              ? "Terminating..."
              : isHost
                ? "Terminate for everyone"
                : "Leave session"}
          </button>
        </div>
      </div>
    </div>
  );
}