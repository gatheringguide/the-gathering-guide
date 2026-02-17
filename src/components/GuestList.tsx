"use client";

import { formatPhoneDisplay } from "@/lib/utils";

type RSVP = {
  id: string;
  guest_name: string;
  phone: string;
  status: string;
  created_at: string;
};

export default function GuestList({ rsvps }: { rsvps: RSVP[] }) {
  const going = rsvps.filter((r) => r.status === "going");
  const maybe = rsvps.filter((r) => r.status === "maybe");
  const cantGo = rsvps.filter((r) => r.status === "cant_go");

  if (rsvps.length === 0) {
    return (
      <p className="text-gray-400 text-sm text-center py-4">
        No RSVPs yet. Share your event link!
      </p>
    );
  }

  return (
    <div className="space-y-4 max-h-96 overflow-y-auto">
      {going.length > 0 && (
        <Section title="Going" count={going.length} color="green" rsvps={going} />
      )}
      {maybe.length > 0 && (
        <Section title="Maybe" count={maybe.length} color="yellow" rsvps={maybe} />
      )}
      {cantGo.length > 0 && (
        <Section title="Can't Go" count={cantGo.length} color="gray" rsvps={cantGo} />
      )}
    </div>
  );
}

function Section({
  title,
  count,
  color,
  rsvps,
}: {
  title: string;
  count: number;
  color: string;
  rsvps: RSVP[];
}) {
  const colorMap: Record<string, string> = {
    green: "text-green-600",
    yellow: "text-yellow-600",
    gray: "text-gray-500",
  };

  return (
    <div>
      <p className={`text-xs font-semibold uppercase ${colorMap[color]} mb-2`}>
        {title} ({count})
      </p>
      <div className="space-y-1">
        {rsvps.map((r) => (
          <div key={r.id} className="flex items-center justify-between py-1">
            <span className="text-sm text-gray-800">{r.guest_name}</span>
            <span className="text-xs text-gray-400">
              {formatPhoneDisplay(r.phone)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
