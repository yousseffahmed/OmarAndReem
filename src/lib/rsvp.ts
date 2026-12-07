export const rsvpLimits = { name: 100, message: 800 };

export type RsvpReply = {
  requestId: string;
  name: string;
  attending: boolean;
  message: string;
};

export function parseRsvp(value: unknown): RsvpReply | null {
  if (!value || typeof value !== "object") return null;
  const { requestId, name, attending, message } = value as Record<string, unknown>;

  if (
    typeof requestId !== "string" ||
    !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(requestId) ||
    typeof name !== "string" ||
    !name.trim() ||
    name.length > rsvpLimits.name ||
    typeof attending !== "boolean" ||
    typeof message !== "string" ||
    message.length > rsvpLimits.message
  ) return null;

  return { requestId, name: name.trim(), attending, message: message.trim() };
}
