export type TelegramCommand = "start" | "stop" | "status" | "price" | "help" | "unknown";

/** Handles /start payloads and group-qualified commands such as /start@my_bot. */
export function parseTelegramCommand(text: string): TelegramCommand {
  const first = text.trim().split(/\s+/)[0]?.split("@")[0]?.toLowerCase() ?? "";
  if (first === "/start") return "start";
  if (first === "/stop" || first === "/unsubscribe") return "stop";
  if (first === "/status") return "status";
  if (first === "/price" || first === "/market") return "price";
  if (first === "/help") return "help";
  return "unknown";
}

export function mergeTelegramRecipients(staticChatIds: string[], subscriberChatIds: string[]) {
  return [...new Set([...staticChatIds, ...subscriberChatIds].map((id) => id.trim()).filter(Boolean))];
}
