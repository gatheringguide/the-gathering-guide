import { parsePhoneNumberFromString } from "libphonenumber-js";

export function generateSlug(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 40);
  const suffix = Math.random().toString(36).substring(2, 8);
  return `${base}-${suffix}`;
}

export function formatPhone(phone: string): string | null {
  const parsed = parsePhoneNumberFromString(phone, "US");
  if (parsed && parsed.isValid()) {
    return parsed.format("E.164");
  }
  return null;
}

export function formatPhoneDisplay(phone: string): string {
  const parsed = parsePhoneNumberFromString(phone, "US");
  if (parsed) {
    return parsed.formatNational();
  }
  return phone;
}

export function formatDate(date: string): string {
  return new Date(date + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function formatTime(time: string): string {
  const [hours, minutes] = time.split(":");
  const h = parseInt(hours);
  const ampm = h >= 12 ? "PM" : "AM";
  const displayH = h % 12 || 12;
  return `${displayH}:${minutes} ${ampm}`;
}
