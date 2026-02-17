import twilio from "twilio";

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

export async function sendSMS(to: string, body: string) {
  return client.messages.create({
    body,
    from: process.env.TWILIO_PHONE_NUMBER,
    to,
  });
}

export async function sendBulkSMS(
  phones: string[],
  body: string
): Promise<{ sent: number; failed: number }> {
  let sent = 0;
  let failed = 0;

  for (const phone of phones) {
    try {
      await sendSMS(phone, body);
      sent++;
    } catch (err) {
      console.error(`Failed to send SMS to ${phone}:`, err);
      failed++;
    }
  }

  return { sent, failed };
}
