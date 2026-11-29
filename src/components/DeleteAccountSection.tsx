"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function DeleteAccountSection() {
  const [confirmation, setConfirmation] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const supabase = createClient();

  async function handleDeleteAccount() {
    setIsDeleting(true);
    setError(null);

    try {
      const { error } = await supabase.rpc("delete_user_account");

      if (error) {
        if (error.message.includes("AUTHENTICATION_REQUIRED")) {
          throw new Error("You must be signed in to delete your account.");
        }

        if (error.message.includes("ACCOUNT_NOT_FOUND")) {
          throw new Error("Account not found.");
        }

        throw new Error(
          error.message ||
            "Unable to delete your account. Please try again."
        );
      }

      await supabase.auth.signOut();
      router.replace("/account-deleted");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete your account."
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <section className="rounded-xl border border-red-200 bg-red-50 p-4">
      <h2 className="text-lg font-semibold text-red-800">
        Delete account
      </h2>

      <p className="mt-1 text-sm text-red-700">
        This will permanently delete your account and remove your profile.
        This action cannot be undone.
      </p>

      <input
        type="text"
        value={confirmation}
        onChange={(event) => setConfirmation(event.target.value)}
        placeholder="Type DELETE to confirm"
        disabled={isDeleting}
        className="mt-4 w-full rounded-md border border-red-300 bg-white px-3 py-2 text-sm outline-none focus:border-red-500"
      />

      <button
        type="button"
        onClick={handleDeleteAccount}
        disabled={isDeleting || confirmation !== "DELETE"}
        className="mt-3 w-full rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isDeleting ? "Deleting account..." : "Permanently delete my account"}
      </button>

      {error && (
        <p className="mt-2 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
    </section>
  );
}