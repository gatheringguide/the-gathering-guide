import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { sendBulkSMS } from "@/lib/twilio";

export async function POST(request: NextRequest) {
  // Verify cron secret for security
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => [], setAll: () => {} } }
  );

  // Get pending reminders that are due
  const { data: reminders } = await supabase
    .from("scheduled_reminders")
    .select("*, events(id, title)")
    .eq("status", "pending")
    .lte("remind_at", new Date().toISOString());

  if (!reminders || reminders.length === 0) {
    return NextResponse.json({ message: "No reminders due" });
  }

  for (const reminder of reminders) {
    let query = supabase
      .from("rsvps")
      .select("phone")
      .eq("event_id", reminder.event_id);

    if (reminder.target_group !== "all") {
      query = query.eq("status", reminder.target_group);
    }

    const { data: rsvps } = await query;
    const phones = rsvps?.map((r) => r.phone) || [];

    if (phones.length > 0) {
      await sendBulkSMS(phones, reminder.message);
    }

    await supabase
      .from("scheduled_reminders")
      .update({ status: "sent" })
      .eq("id", reminder.id);
  }

  return NextResponse.json({ processed: reminders.length });
}
