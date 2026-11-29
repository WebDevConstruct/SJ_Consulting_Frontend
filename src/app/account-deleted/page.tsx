import Link from "next/link";

export default function AccountDeletedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md rounded-xl border p-6 text-center">
        <h1 className="text-xl font-semibold">
          Account deleted
        </h1>

        <p className="mt-2 text-sm text-gray-600">
          Your account and profile have been permanently deleted.
        </p>

        <Link
          href="/"
          className="mt-6 inline-block rounded-md bg-black px-4 py-2 text-sm text-white"
        >
          Return home
        </Link>
      </div>
    </main>
  );
}