import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import NavBar from "@/components/NavBar";
import EventForm from "@/components/EventForm";

export default async function EditEventPage({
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

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar displayName={profile?.display_name} />
      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Edit Event</h1>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8">
          <EventForm
            mode="edit"
            initialData={{
              id: event.id,
              slug: event.slug,
              title: event.title,
              description: event.description || "",
              event_date: event.event_date || "",
              start_time: event.start_time || "",
              end_time: event.end_time || "",
              location: event.location || "",
              theme: event.theme,
              cover_image_path: event.cover_image_path || "",
            }}
          />
        </div>
      </main>
    </div>
  );
}
