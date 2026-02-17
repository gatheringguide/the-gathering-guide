"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function NavBar({ displayName }: { displayName?: string }) {
  const router = useRouter();
  const supabase = createClient();

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/");
  }

  return (
    <nav className="border-b border-gray-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        <Link href="/dashboard" className="text-xl font-bold text-purple-600">
          The Gathering Guide
        </Link>
        <div className="flex items-center gap-4">
          <Link
            href="/events/new"
            className="px-4 py-2 bg-purple-600 text-white rounded-full text-sm font-semibold hover:bg-purple-700 transition"
          >
            + New Event
          </Link>
          <Link
            href="/settings"
            className="text-sm text-gray-600 hover:text-gray-900 transition"
          >
            {displayName || "Settings"}
          </Link>
          <button
            onClick={handleSignOut}
            className="text-sm text-gray-400 hover:text-gray-600 transition"
          >
            Log out
          </button>
        </div>
      </div>
    </nav>
  );
}
