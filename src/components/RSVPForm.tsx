"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatPhone } from "@/lib/utils";
import type { ThemeConfig } from "@/lib/themes";

export default function RSVPForm({
  eventId,
  theme,
}: {
  eventId: string;
  theme: ThemeConfig;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState<"going" | "maybe" | "cant_go">("going");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formatted = formatPhone(phone);
    if (!formatted) {
      setError("Please enter a valid phone number.");
      setLoading(false);
      return;
    }

    const { error: upsertError } = await supabase.from("rsvps").upsert(
      {
        event_id: eventId,
        guest_name: name,
        phone: formatted,
        status,
      },
      { onConflict: "event_id,phone" }
    );

    if (upsertError) {
      setError(upsertError.message);
    } else {
      setSubmitted(true);
    }
    setLoading(false);
  }

  if (submitted) {
    return (
      <div className="text-center py-4">
        <p className="text-2xl mb-2">
          {status === "going" ? "🎉" : status === "maybe" ? "🤔" : "😢"}
        </p>
        <p className="font-semibold text-gray-900">
          {status === "going"
            ? "You're in! See you there!"
            : status === "maybe"
            ? "We hope you can make it!"
            : "Sorry you can't make it!"}
        </p>
        <button
          onClick={() => setSubmitted(false)}
          className="mt-3 text-sm text-purple-600 hover:underline"
        >
          Change your RSVP
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-gray-900"
          required
        />
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Phone number"
          className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-gray-900"
          required
        />
      </div>

      <div className="flex gap-2">
        {(["going", "maybe", "cant_go"] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatus(s)}
            className={`flex-1 py-3 rounded-xl font-semibold text-sm transition ${
              status === s
                ? s === "going"
                  ? "bg-green-500 text-white"
                  : s === "maybe"
                  ? "bg-yellow-500 text-white"
                  : "bg-gray-500 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {s === "going" ? "Going" : s === "maybe" ? "Maybe" : "Can't Go"}
          </button>
        ))}
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className={`w-full py-3 rounded-xl font-semibold transition disabled:opacity-50 ${theme.buttonClass}`}
      >
        {loading ? "Submitting..." : "Submit RSVP"}
      </button>
    </form>
  );
}
