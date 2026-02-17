import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sendSMS } from "@/lib/twilio";
import { formatPhone } from "@/lib/utils";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { eventId, eventTitle, eventUrl, phone, guestName } = await request.json();

  if (!eventId || !phone || !eventUrl) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  // Verify the user is the host
  const { data: event } = await supabase
    .from("events")
    .select("id, host_id")
    .eq("id", eventId)
    .eq("host_id", user.id)
    .single();

  if (!event) {
    return NextResponse.json({ error: "Event not found or not authorized" }, { status: 403 });
  }

  const formatted = formatPhone(phone);
  if (!formatted) {
    return NextResponse.json({ error: "Invalid phone number" }, { status: 400 });
  }

  // Create invitation record
  await supabase.from("invitations").upsert(
    {
      event_id: eventId,
      phone: formatted,
      guest_name: guestName || null,
      status: "sent",
    },
    { onConflict: "event_id,phone" }
  );

  // Send SMS
  const smsBody = guestName
    ? `Hey ${guestName}! You're invited to ${eventTitle}. RSVP here: ${eventUrl}`
    : `You're invited to ${eventTitle}! RSVP here: ${eventUrl}`;

  try {
    await sendSMS(formatted, smsBody);
  } catch (err) {
    console.error("SMS failed:", err);
    return NextResponse.json({ error: "Failed to send SMS" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
