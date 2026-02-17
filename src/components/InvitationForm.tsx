"use client";

import { useState } from "react";
import { formatPhoneDisplay } from "@/lib/utils";

type Invitation = {
  id: string;
  phone: string;
  guest_name: string | null;
  status: string;
  created_at: string;
};

export default function InvitationForm({
  eventId,
  eventTitle,
  eventUrl,
  invitations,
}: {
  eventId: string;
  eventTitle: string;
  eventUrl: string;
  invitations: Invitation[];
}) {
  const [phone, setPhone] = useState("");
  const [guestName, setGuestName] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSending(true);

    try {
      const res = await fetch("/api/invitations/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId,
          eventTitle,
          eventUrl,
          phone,
          guestName: guestName || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send");

      setSuccess(`Invitation sent to ${phone}!`);
      setPhone("");
      setGuestName("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
    setSending(false);
  }

  return (
    <div>
      <form onSubmit={handleSend} className="flex gap-3 mb-4">
        <input
          type="text"
          value={guestName}
          onChange={(e) => setGuestName(e.target.value)}
          placeholder="Guest name (optional)"
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-gray-900"
        />
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Phone number"
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-gray-900"
          required
        />
        <button
          type="submit"
          disabled={sending}
          className="px-6 py-2 bg-purple-600 text-white text-sm rounded-lg font-semibold hover:bg-purple-700 transition disabled:opacity-50"
        >
          {sending ? "Sending..." : "Send Invite"}
        </button>
      </form>

      {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
      {success && <p className="text-green-600 text-sm mb-3">{success}</p>}

      {invitations.length > 0 && (
        <div className="border-t pt-4">
          <h3 className="text-sm font-semibold text-gray-500 mb-3">
            Sent Invitations ({invitations.length})
          </h3>
          <div className="space-y-2">
            {invitations.map((inv) => (
              <div
                key={inv.id}
                className="flex items-center justify-between text-sm py-1"
              >
                <div>
                  <span className="text-gray-800">
                    {inv.guest_name || "Guest"}
                  </span>
                  <span className="text-gray-400 ml-2">
                    {formatPhoneDisplay(inv.phone)}
                  </span>
                </div>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    inv.status === "sent"
                      ? "bg-green-100 text-green-700"
                      : inv.status === "responded"
                      ? "bg-purple-100 text-purple-700"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {inv.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
