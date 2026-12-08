export const EMPTY_AI_REPLY_FALLBACK =
  "I received an empty reply from that AI model. Please try asking again or switch models above.";

export const OFFLINE_AI_ERROR_FALLBACK =
  "We could not reach the AI assistant right now. Check that your backend is online and try again, or switch models above.";

const GENERIC_TRANSPORT_ERROR_RE =
  /^(network error|timeout|econnrefused|err_network|request failed with status code|internal server error)/i;

/**
 * Guarantees the chat bubble never renders blank even if an upstream local
 * or cloud model omits the reply string.
 */
export function resolveAssistantReply(reply: unknown): string {
  if (typeof reply === "string" && reply.trim().length > 0) {
    return reply.trim();
  }
  return EMPTY_AI_REPLY_FALLBACK;
}

/**
 * Surfaces actionable backend messages (such as HTTP 503 uninstalled local
 * Ollama model hints) while falling back to calm offline copy for raw network
 * or generic server errors.
 */
export function formatAiChatErrorMessage(error: unknown): string {
  const rawMessage =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : "";
  const trimmed = rawMessage.trim();

  if (!trimmed || GENERIC_TRANSPORT_ERROR_RE.test(trimmed)) {
    return OFFLINE_AI_ERROR_FALLBACK;
  }

  return trimmed;
}
