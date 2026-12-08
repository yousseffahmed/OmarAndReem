export function normalizePin(value: string) {
  return value.replace(/[٠-٩۰-۹]/g, char => String(char.charCodeAt(0) & 15));
}
