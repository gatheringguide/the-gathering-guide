import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import NavBar from "@/components/NavBar";
import GuestList from "@/components/GuestList";
import TextBlastForm from "@/components/TextBlastForm";
import InvitationForm from "@/components/InvitationForm";
import CopyButton from "@/components/CopyButton";
import { formatDate, formatTime } from "@/lib/utils";

export default async function ManageEventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: event } = await supabase
    .from("events")
    .select("*")
    .eq("slug", slug)
    .eq("host_id", user.id)
    .single();

  if (!event) notFound();

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", user.id)
    .single();

  const { data: rsvps } = await supabase
    .from("rsvps")
    .select("*")
    .eq("event_id", event.id)
    .order("created_at", { ascending: false });

  const { data: blasts } = await supabase
    .from("text_blasts")
    .select("*")
    .eq("event_id", event.id)
    .order("created_at", { ascending: false });

  const { data: invitations } = await supabase
    .from("invitations")
    .select("*")
    .eq("event_id", event.id)
    .order("created_at", { ascending: false });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const eventUrl = `${appUrl}/e/${event.slug}`;

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar displayName={profile?.display_name} />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{event.title}</h1>
            <div className="flex gap-3 mt-2 text-sm text-gray-500">
              {event.event_date && <span>{formatDate(event.event_date)}</span>}
              {event.start_time && <span>{formatTime(event.start_time)}</span>}
              {event.location && <span>@ {event.location}</span>}
            </div>
          </div>
          <div className="flex gap-2">
            <Link
              href={`/e/${event.slug}`}
              target="_blank"
              className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition"
            >
              View Page
            </Link>
            <Link
              href={`/events/${event.slug}/edit`}
              className="px-4 py-2 text-sm bg-purple-100 text-purple-700 rounded-full hover:bg-purple-200 transition"
            >
              Edit
            </Link>
          </div>
        </div>

        {/* Share Link */}
        <div className="bg-white rounded-xl p-4 mb-6 border border-gray-100 shadow-sm">
          <p className="text-sm text-gray-500 mb-1">Share this link with your guests:</p>
          <div className="flex gap-2">
            <input
              type="text"
              readOnly
              value={eventUrl}
              className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700"
            />
            <CopyButton text={eventUrl} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Guest List */}
          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Guest List ({rsvps?.length || 0})
            </h2>
            <GuestList rsvps={rsvps || []} />
          </div>

          {/* Text Blasts */}
          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Text Blasts
            </h2>
            <TextBlastForm
              eventId={event.id}
              rsvps={rsvps || []}
            />
            {blasts && blasts.length > 0 && (
              <div className="mt-6 border-t pt-4">
                <h3 className="text-sm font-semibold text-gray-500 mb-3">
                  Previous Blasts
                </h3>
                <div className="space-y-3">
                  {blasts.map((blast) => (
                    <div
                      key={blast.id}
                      className="text-sm bg-gray-50 rounded-lg p-3"
                    >
                      <p className="text-gray-700">{blast.message}</p>
                      <div className="flex gap-3 mt-1 text-xs text-gray-400">
                        <span>To: {blast.target_group}</span>
                        <span>{blast.recipient_count} recipients</span>
                        <span className={blast.status === "sent" ? "text-green-500" : blast.status === "failed" ? "text-red-500" : "text-yellow-500"}>
                          {blast.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Invitations */}
          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm lg:col-span-2">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Invite by Phone
            </h2>
            <InvitationForm
              eventId={event.id}
              eventTitle={event.title}
              eventUrl={eventUrl}
              invitations={invitations || []}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

