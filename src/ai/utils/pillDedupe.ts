import { AiChoiceOption } from "../types/ai";

const LEADING_PILL_PREFIX_RE =
  /^(?:please\s+)?(?:use|choose|select|pick|pay\s+from|log\s+from|spend\s+from|from|with|set\s+to|make\s+it|switch\s+to)\s+/i;

function normalizePillText(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}£.\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripLeadingPillPrefix(normalized: string): string {
  let current = normalized;
  let previous = "";
  while (current !== previous) {
    previous = current;
    current = current.replace(LEADING_PILL_PREFIX_RE, "").trim();
  }
  return current;
}

/**
 * Keeps direct-answer green pills (`choices`) and secondary grey pills (`nextSteps`)
 * working harmoniously together while removing exact or prefix-paraphrased duplicates
 * (e.g. "HSBC Main" + "Use HSBC Main") and suppressing competing grey pills when a
 * confirmation draft card is pending.
 */
export function dedupeChatPills(
  rawChoices: AiChoiceOption[] | null | undefined,
  rawNextSteps: AiChoiceOption[] | null | undefined,
  hasPendingDraft: boolean,
): {
  choices: AiChoiceOption[];
  nextSteps: AiChoiceOption[];
} {
  const seenKeys = new Set<string>();

  const registerAndCheck = (option: AiChoiceOption): boolean => {
    const normText = normalizePillText(option.text);
    const normValue = normalizePillText(option.value);
    const strippedText = stripLeadingPillPrefix(normText);
    const strippedValue = stripLeadingPillPrefix(normValue);

    const keys = [normText, normValue, strippedText, strippedValue].filter(
      Boolean,
    );
    if (keys.length === 0 || keys.some((key) => seenKeys.has(key))) {
      return false;
    }
    for (const key of keys) {
      seenKeys.add(key);
    }
    return true;
  };

  const choices: AiChoiceOption[] = [];
  if (Array.isArray(rawChoices)) {
    for (const item of rawChoices) {
      if (
        typeof item?.text !== "string" ||
        typeof item?.value !== "string" ||
        !item.text.trim() ||
        !item.value.trim()
      ) {
        continue;
      }
      const clean: AiChoiceOption = {
        text: item.text.trim(),
        value: item.value.trim(),
      };
      if (registerAndCheck(clean)) {
        choices.push(clean);
      }
    }
  }

  const nextSteps: AiChoiceOption[] = [];
  if (!hasPendingDraft && Array.isArray(rawNextSteps)) {
    for (const item of rawNextSteps) {
      if (
        typeof item?.text !== "string" ||
        typeof item?.value !== "string" ||
        !item.text.trim() ||
        !item.value.trim()
      ) {
        continue;
      }
      const clean: AiChoiceOption = {
        text: item.text.trim(),
        value: item.value.trim(),
      };
      if (registerAndCheck(clean)) {
        nextSteps.push(clean);
      }
    }
  }

  return { choices, nextSteps };
}
