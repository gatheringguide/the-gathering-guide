import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { getTheme } from "@/lib/themes";
import { formatDate, formatTime } from "@/lib/utils";
import RSVPForm from "@/components/RSVPForm";
import RSVPSummary from "@/components/RSVPSummary";
import CommentThread from "@/components/CommentThread";
import PhotoGallery from "@/components/PhotoGallery";
import ConfettiEffect from "@/components/ConfettiEffect";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: event } = await supabase
    .from("events")
    .select("title, description")
    .eq("slug", slug)
    .single();

  if (!event) return { title: "Event Not Found" };
  return {
    title: `${event.title} | The Gathering Guide`,
    description: event.description || `You're invited to ${event.title}!`,
  };
}

export default async function PublicEventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: event } = await supabase
    .from("events")
    .select("*")
    .eq("slug", slug)
    .single();

  if (!event) notFound();

  const theme = getTheme(event.theme);

  const { data: rsvps } = await supabase
    .from("rsvps")
    .select("id, guest_name, status")
    .eq("event_id", event.id);

  const { data: comments } = await supabase
    .from("comments")
    .select("id, author_name, content, content_type, created_at")
    .eq("event_id", event.id)
    .order("created_at", { ascending: true });

  const { data: photos } = await supabase
    .from("photos")
    .select("id, storage_path, uploaded_by_name, caption, created_at")
    .eq("event_id", event.id)
    .order("created_at", { ascending: false });

  const coverUrl = event.cover_image_path
    ? supabase.storage
        .from("event-covers")
        .getPublicUrl(event.cover_image_path).data.publicUrl
    : null;

  const goingCount = rsvps?.filter((r) => r.status === "going").length || 0;
  const maybeCount = rsvps?.filter((r) => r.status === "maybe").length || 0;

  return (
    <div className={`min-h-screen bg-gradient-to-br ${theme.gradient}`}>
      {theme.animation === "confetti" && <ConfettiEffect />}

      <div className="max-w-2xl mx-auto px-4 py-8 relative z-10">
        {/* Hero */}
        <div className="text-center mb-8">
          {coverUrl && (
            <div className="mb-6 rounded-2xl overflow-hidden shadow-xl">
              <img
                src={coverUrl}
                alt={event.title}
                className="w-full h-64 object-cover"
              />
            </div>
          )}
          <h1
            className={`text-4xl md:text-5xl font-bold ${theme.textColor} mb-4 ${
              theme.animation === "neon-glow" ? "animate-neon-glow" : ""
            }`}
          >
            {event.title}
          </h1>
          {event.description && (
            <p className={`text-lg ${theme.textColor} opacity-80 mb-4`}>
              {event.description}
            </p>
          )}

          <div className={`flex flex-wrap gap-4 justify-center ${theme.textColor} opacity-90 text-sm`}>
            {event.event_date && (
              <span className="flex items-center gap-1">
                📅 {formatDate(event.event_date)}
              </span>
            )}
            {event.start_time && (
              <span className="flex items-center gap-1">
                🕐 {formatTime(event.start_time)}
                {event.end_time && ` - ${formatTime(event.end_time)}`}
              </span>
            )}
            {event.location && (
              <span className="flex items-center gap-1">
                📍 {event.location}
              </span>
            )}
          </div>
        </div>

        {/* RSVP Summary */}
        <RSVPSummary
          goingCount={goingCount}
          maybeCount={maybeCount}
          theme={theme}
        />

        {/* RSVP Form */}
        <div className={`${theme.cardBg} rounded-2xl p-6 mb-6`}>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">RSVP</h2>
          <RSVPForm eventId={event.id} theme={theme} />
        </div>

        {/* Guest List */}
        {rsvps && rsvps.length > 0 && (
          <div className={`${theme.cardBg} rounded-2xl p-6 mb-6`}>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Guest List
            </h2>
            <GuestNames rsvps={rsvps} />
          </div>
        )}

        {/* Comments */}
        <div className={`${theme.cardBg} rounded-2xl p-6 mb-6`}>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Comments
          </h2>
          <CommentThread
            eventId={event.id}
            initialComments={comments || []}
          />
        </div>

        {/* Photos */}
        <div className={`${theme.cardBg} rounded-2xl p-6`}>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Photos</h2>
          <PhotoGallery
            eventId={event.id}
            initialPhotos={photos || []}
          />
        </div>
      </div>
    </div>
  );
}

function GuestNames({
  rsvps,
}: {
  rsvps: { id: string; guest_name: string; status: string }[];
}) {
  const going = rsvps.filter((r) => r.status === "going");
  const maybe = rsvps.filter((r) => r.status === "maybe");

  return (
    <div className="space-y-3">
      {going.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-green-600 uppercase mb-1">
            Going ({going.length})
          </p>
          <p className="text-sm text-gray-700">
            {going.map((r) => r.guest_name).join(", ")}
          </p>
        </div>
      )}
      {maybe.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-yellow-600 uppercase mb-1">
            Maybe ({maybe.length})
          </p>
          <p className="text-sm text-gray-700">
            {maybe.map((r) => r.guest_name).join(", ")}
          </p>
        </div>
      )}
    </div>
  );
}
