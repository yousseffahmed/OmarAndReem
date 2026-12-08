import type { Language } from "@/i18n/language";

export const rsvpLimits = { name: 100, message: 800 };

export type RsvpReply = {
  requestId: string;
  name: string;
  attending: boolean;
  message: string;
  language: Language;
};

export type RsvpReceipt = {
  name: string;
  attending: boolean;
  hasMessage: boolean;
};

export type RsvpStatus =
  | { state: "available" | "pending" }
  | { state: "recorded"; receipt: RsvpReceipt };

export function parseRsvp(value: unknown, fallbackLanguage: Language): RsvpReply | null {
  if (!value || typeof value !== "object") return null;
  const { requestId, name, attending, message, language = fallbackLanguage } = value as Record<string, unknown>;

  if (
    typeof requestId !== "string" ||
    !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(requestId) ||
    typeof name !== "string" ||
    !name.trim() ||
    name.length > rsvpLimits.name ||
    typeof attending !== "boolean" ||
    typeof message !== "string" ||
    message.length > rsvpLimits.message ||
    (language !== "en" && language !== "ar")
  ) return null;

  return { requestId: requestId.toLowerCase(), name: name.trim(), attending, message: message.trim() ? message : "", language };
}
