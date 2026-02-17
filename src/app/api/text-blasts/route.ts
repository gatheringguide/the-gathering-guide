import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sendBulkSMS } from "@/lib/twilio";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { eventId, message, targetGroup } = await request.json();

  if (!eventId || !message || !targetGroup) {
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

  // Get target RSVPs
  let query = supabase.from("rsvps").select("phone").eq("event_id", eventId);

  if (targetGroup !== "all") {
    query = query.eq("status", targetGroup);
  }

  const { data: rsvps } = await query;
  const phones = rsvps?.map((r) => r.phone) || [];

  if (phones.length === 0) {
    return NextResponse.json({ error: "No recipients found" }, { status: 400 });
  }

  // Create blast record
  const { data: blast } = await supabase
    .from("text_blasts")
    .insert({
      event_id: eventId,
      sent_by: user.id,
      message,
      target_group: targetGroup,
      recipient_count: phones.length,
      status: "sending",
    })
    .select("id")
    .single();

  // Send SMS
  const result = await sendBulkSMS(phones, message);

  // Update blast status
  if (blast) {
    await supabase
      .from("text_blasts")
      .update({
        status: result.failed === phones.length ? "failed" : "sent",
        recipient_count: result.sent,
      })
      .eq("id", blast.id);
  }

  return NextResponse.json({
    sent: result.sent,
    failed: result.failed,
  });
}
