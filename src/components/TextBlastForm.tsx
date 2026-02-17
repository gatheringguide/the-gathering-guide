"use client";

import { useState } from "react";

type RSVP = {
  id: string;
  guest_name: string;
  phone: string;
  status: string;
};

type TargetGroup = "all" | "going" | "maybe" | "not_responded" | "cant_go";

export default function TextBlastForm({
  eventId,
  rsvps,
}: {
  eventId: string;
  rsvps: RSVP[];
}) {
  const [message, setMessage] = useState("");
  const [targetGroup, setTargetGroup] = useState<TargetGroup>("all");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ sent: number; failed: number } | null>(null);
  const [error, setError] = useState("");

  function getRecipientCount() {
    if (targetGroup === "all") return rsvps.length;
    if (targetGroup === "going") return rsvps.filter((r) => r.status === "going").length;
    if (targetGroup === "maybe") return rsvps.filter((r) => r.status === "maybe").length;
    if (targetGroup === "cant_go") return rsvps.filter((r) => r.status === "cant_go").length;
    return 0;
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;
    setError("");
    setResult(null);
    setSending(true);

    try {
      const res = await fetch("/api/text-blasts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId, message, targetGroup }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send");

      setResult({ sent: data.sent, failed: data.failed });
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
    setSending(false);
  }

  const recipientCount = getRecipientCount();

  return (
    <form onSubmit={handleSend} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Send to
        </label>
        <select
          value={targetGroup}
          onChange={(e) => setTargetGroup(e.target.value as TargetGroup)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-gray-900"
        >
          <option value="all">All RSVPs ({rsvps.length})</option>
          <option value="going">Going ({rsvps.filter((r) => r.status === "going").length})</option>
          <option value="maybe">Maybe ({rsvps.filter((r) => r.status === "maybe").length})</option>
          <option value="cant_go">Can&apos;t Go ({rsvps.filter((r) => r.status === "cant_go").length})</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Message
        </label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Hey everyone! Just a reminder that..."
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none resize-none text-gray-900"
          required
        />
        <p className="text-xs text-gray-400 mt-1">
          {message.length}/320 characters
        </p>
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}
      {result && (
        <p className="text-green-600 text-sm">
          Sent to {result.sent} recipient{result.sent !== 1 ? "s" : ""}
          {result.failed > 0 && ` (${result.failed} failed)`}
        </p>
      )}

      <button
        type="submit"
        disabled={sending || recipientCount === 0 || !message.trim()}
        className="w-full py-3 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 transition disabled:opacity-50"
      >
        {sending
          ? "Sending..."
          : `Send to ${recipientCount} recipient${recipientCount !== 1 ? "s" : ""}`}
      </button>
    </form>
  );
}
