"use client";

import { useEffect } from "react";

import { Book, Lock, Sparkles, X } from "lucide-react";

import { Button } from "@components/Button";
import type { StudentCourse } from "./cbt-types";
import { useGlobalContext } from "../../../Context";

type AccessChoiceModalProps = {
  open: boolean;
  course: StudentCourse | null;
  questionsRemainingToday: number;
  onClose: () => void;
  onTestQuestions: (course: StudentCourse) => void;
  onBuyNow: (course: StudentCourse) => void;
 
};

const AccessChoiceModal = ({
  open,
  course,
  questionsRemainingToday,
  onClose,
  onTestQuestions,
  onBuyNow,

}: AccessChoiceModalProps) => {

  const {setSelectedCourse, setPreviewSessionState, setGetCourse} = useGlobalContext()
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open || !course) return null;

  const canTestQuestions = questionsRemainingToday > 0;
  const priceLabel = course.price_amount
    ? `${course.price_currency} ${course.price_amount}`
    : "Free";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 px-4 py-8">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="access-choice-title"
        className="relative max-h-full w-full max-w-md overflow-y-auto rounded-2xl border border-paper-line bg-paper p-6 shadow-xl dark:border-ink-line dark:bg-ink-soft"
      >
        <button
          type="button"
          onClick={()=> {
            setSelectedCourse(null);
            setPreviewSessionState(null);
            setGetCourse(false);
            onClose();

          }}
          aria-label="Close access options"
          className="absolute right-4 top-4 rounded-full p-2 text-ink/50 transition hover:bg-paper-soft hover:text-ink dark:text-paper/50 dark:hover:bg-ink dark:hover:text-paper"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-metal-soft">
            <Lock className="h-5 w-5 text-ink dark:text-gold-300" />
          </div>

          <div>
            <h2
              id="access-choice-title"
              className="font-display text-xl font-bold"
            >
              This course is locked
            </h2>

            <p className="mt-1 text-sm text-ink/60 dark:text-paper/60">
              Try a short preview or unlock the full course.
            </p>
          </div>
        </div>

        <section className="mt-6 rounded-xl border border-paper-line bg-paper-soft p-4 dark:border-ink-line dark:bg-ink">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-700 dark:text-gold-200">
            {course.course_code}
          </p>

          <h3 className="mt-2 font-display text-lg font-bold leading-snug">
            {course.course_title}
          </h3>

          <p className="mt-2 text-sm leading-6 text-ink/65 dark:text-paper/65">
            {course.objective || "Course objectives will be published soon."}
          </p>

          <div className="mt-4 flex items-center justify-between border-t border-paper-line pt-4 dark:border-ink-line">
            <span className="text-sm text-ink/60 dark:text-paper/60">
              Full access
            </span>

            <span className="text-base font-bold text-ink dark:text-gold-300">
              {priceLabel}
            </span>
          </div>
        </section>

        <section className="mt-5">
          <div className="rounded-xl border border-gold-400/40 bg-gold-400/5 p-4">
            <div className="flex items-start gap-3">
              <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-gold-600 dark:text-gold-300" />

              <div>
                <p className="text-sm font-semibold">
                  Test 10 questions
                </p>

                <p className="mt-1 text-sm leading-6 text-ink/65 dark:text-paper/65">
                  Get a quick preview of this course. You can practise up to 10
                  questions today. Peer and multiplayer sessions are not
                  available in preview mode.
                </p>

                <p className="mt-2 text-xs font-medium text-ink/50 dark:text-paper/50">
                  {canTestQuestions
                    ? `${questionsRemainingToday} free question${
                        questionsRemainingToday === 1 ? "" : "s"
                      } remaining today`
                    : "You have used today’s free preview allowance."}
                </p>
              </div>
            </div>

            <Button
              className="mt-4 w-full"
              text={
                canTestQuestions
                  ? `Test ${Math.min(questionsRemainingToday, 10)} questions`
                  : "Daily preview used"
              }
              type="button"
              disabled={!canTestQuestions}
              onClick={() => onTestQuestions(course)}
            />
          </div>
        </section>

        <section className="mt-4">
          <div className="rounded-xl border border-paper-line bg-paper-soft p-4 dark:border-ink-line dark:bg-ink">
            <div className="flex items-start gap-3">
              <Book className="mt-0.5 h-5 w-5 shrink-0 text-ink dark:text-gold-300" />

              <div>
                <p className="text-sm font-semibold">Buy full access</p>

                <p className="mt-1 text-sm leading-6 text-ink/65 dark:text-paper/65">
                  Unlock solo, peer, and multiplayer sessions for this course.
                </p>
              </div>
            </div>

            <Button
              className="mt-4 w-full"
              text={`Buy now — ${priceLabel}`}
              type="button"
              onClick={() => onBuyNow(course)}
            />
          </div>
        </section>
      </div>
    </div>
  );
};

export default AccessChoiceModal;