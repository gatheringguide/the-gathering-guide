import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import NavBar from "@/components/NavBar";
import { formatDate } from "@/lib/utils";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", user.id)
    .single();

  const { data: events } = await supabase
    .from("events")
    .select("id, slug, title, event_date, theme, created_at")
    .eq("host_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar displayName={profile?.display_name} />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Your Events</h1>
          <Link
            href="/events/new"
            className="px-6 py-3 bg-purple-600 text-white rounded-full font-semibold hover:bg-purple-700 transition"
          >
            + Create Event
          </Link>
        </div>

        {!events || events.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-5xl mb-4">🎉</p>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              No events yet
            </h2>
            <p className="text-gray-500 mb-6">
              Create your first event and start inviting guests!
            </p>
            <Link
              href="/events/new"
              className="px-6 py-3 bg-purple-600 text-white rounded-full font-semibold hover:bg-purple-700 transition"
            >
              Create your first event
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {events.map((event) => (
              <Link
                key={event.id}
                href={`/events/${event.slug}/manage`}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition flex items-center justify-between"
              >
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {event.title}
                  </h3>
                  {event.event_date && (
                    <p className="text-sm text-gray-500 mt-1">
                      {formatDate(event.event_date)}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded-full capitalize">
                    {event.theme}
                  </span>
                  <span className="text-gray-400">→</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
