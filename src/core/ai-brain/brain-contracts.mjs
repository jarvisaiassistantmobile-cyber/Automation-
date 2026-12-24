
/**
 * JARVIS AI BRAIN
 * FILE 01: SHARED CONTRACTS
 *
 * Central data contracts for every AI Brain module.
 * No API calls and no external side effects.
 */

export const BRAIN_CONTRACT_VERSION = "1.0.0";

export const SUPPORTED_LANGUAGES = Object.freeze([
  "TELUGU",
  "ENGLISH",
  "MIXED_TE_EN",
  "UNKNOWN",
]);

export const INPUT_SOURCES = Object.freeze([
  "TEXT",
  "VOICE",
  "SYSTEM",
]);

export const INTENT_TYPES = Object.freeze([
  "QUESTION",
  "INFORMATION_REQUEST",
  "COMMAND",
  "CREATION_REQUEST",
  "AUTOMATION_REQUEST",
  "DEVICE_CONTROL",
  "TROUBLESHOOTING",
  "MULTI_STEP_GOAL",
  "UNKNOWN",
]);

export const BRAIN_STATUSES = Object.freeze([
  "RECEIVED",
  "PROCESSING",
  "NEEDS_CLARIFICATION",
  "READY",
  "COMPLETED",
  "FAILED",
]);

export const MEMORY_ROLES = Object.freeze([
  "user",
  "assistant",
]);

export const ERROR_CODES = Object.freeze({
  INVALID_REQUEST: "BRAIN_INVALID_REQUEST",
  EMPTY_MESSAGE: "BRAIN_EMPTY_MESSAGE",
  INVALID_LANGUAGE: "BRAIN_INVALID_LANGUAGE",
  INVALID_CONTEXT: "BRAIN_INVALID_CONTEXT",
  INVALID_INTENT: "BRAIN_INVALID_INTENT",
  INVALID_RESPONSE: "BRAIN_INVALID_RESPONSE",
  PROCESSING_FAILED: "BRAIN_PROCESSING_FAILED",
  BACKEND_UNAVAILABLE: "BRAIN_BACKEND_UNAVAILABLE",
  TIMEOUT: "BRAIN_TIMEOUT",
});

export class BrainContractError extends Error {
  constructor(code, message, details = null) {
    super(message);
    this.name = "BrainContractError";
    this.code = code;
    this.details = details;
  }
}

function isPlainObject(value) {
  if (!value || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return (
    prototype === Object.prototype ||
    prototype === null
  );
}

function isNonEmptyString(value) {
  return (
    typeof value === "string" &&
    value.trim().length > 0
  );
}

function createId() {
  if (
    globalThis.crypto &&
    typeof globalThis.crypto.randomUUID === "function"
  ) {
    return globalThis.crypto.randomUUID();
  }

  return `jarvis-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2)}`;
}

function validateHistory(history) {
  if (!Array.isArray(history)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_CONTEXT,
      "Conversation history must be an array."
    );
  }

  return history.map((item, index) => {
    if (
      !isPlainObject(item) ||
      !MEMORY_ROLES.includes(item.role) ||
      !isNonEmptyString(item.content)
    ) {
      throw new BrainContractError(
        ERROR_CODES.INVALID_CONTEXT,
        "Invalid conversation history item.",
        { index }
      );
    }

    return Object.freeze({
      role: item.role,
      content: item.content,
    });
  });
}

export function createBrainRequest(input = {}) {
  if (!isPlainObject(input)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_REQUEST,
      "Brain request must be a plain object."
    );
  }

  if (!isNonEmptyString(input.message)) {
    throw new BrainContractError(
      ERROR_CODES.EMPTY_MESSAGE,
      "User message cannot be empty."
    );
  }

  const language = input.language ?? "UNKNOWN";

  if (!SUPPORTED_LANGUAGES.includes(language)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_LANGUAGE,
      "Unsupported language.",
      { language }
    );
  }

  const source = input.source ?? "TEXT";

  if (!INPUT_SOURCES.includes(source)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_REQUEST,
      "Unsupported input source.",
      { source }
    );
  }

  const sessionId = input.sessionId ?? null;

  if (
    sessionId !== null &&
    !isNonEmptyString(sessionId)
  ) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_CONTEXT,
      "Invalid session identifier."
    );
  }

  const context = input.context ?? {};

  if (!isPlainObject(context)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_CONTEXT,
      "Context must be a plain object."
    );
  }

  const history = validateHistory(
    context.history ?? []
  );

  const requestId = input.requestId ?? createId();

  if (!isNonEmptyString(requestId)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_REQUEST,
      "Invalid request ID."
    );
  }

  const receivedAt =
    input.receivedAt ?? new Date().toISOString();

  if (
    typeof receivedAt !== "string" ||
    Number.isNaN(Date.parse(receivedAt))
  ) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_REQUEST,
      "Invalid request timestamp."
    );
  }

  return Object.freeze({
    contractVersion: BRAIN_CONTRACT_VERSION,
    requestId,
    sessionId,
    source,
    originalMessage: input.message,
    language,
    context: Object.freeze({
      history: Object.freeze(history),
    }),
    receivedAt,
  });
}

export function validateBrainIntent(intent) {
  if (!isPlainObject(intent)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_INTENT,
      "Intent must be a plain object."
    );
  }

  if (!INTENT_TYPES.includes(intent.type)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_INTENT,
      "Invalid intent type.",
      { type: intent.type }
    );
  }

  if (!isNonEmptyString(intent.goal)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_INTENT,
      "Intent goal is required."
    );
  }

  const arrayFields = [
    "entities",
    "constraints",
    "assumptions",
    "uncertainty",
  ];

  const result = {
    type: intent.type,
    goal: intent.goal,
  };

  for (const field of arrayFields) {
    const value = intent[field] ?? [];

    if (
      !Array.isArray(value) ||
      !value.every((item) => typeof item === "string")
    ) {
      throw new BrainContractError(
        ERROR_CODES.INVALID_INTENT,
        `Intent ${field} must be an array of strings.`
      );
    }

    result[field] = Object.freeze([...value]);
  }

  result.clarificationRequired =
    Boolean(intent.clarificationRequired);

  return Object.freeze(result);
}

export function createBrainResponse({
  requestId,
  status,
  message,
  intent = null,
  clarification = null,
  metadata = {},
}) {
  if (!isNonEmptyString(requestId)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_RESPONSE,
      "Response requestId is required."
    );
  }

  if (!BRAIN_STATUSES.includes(status)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_RESPONSE,
      "Invalid response status."
    );
  }

  if (!isNonEmptyString(message)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_RESPONSE,
      "Response message is required."
    );
  }

  if (!isPlainObject(metadata)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_RESPONSE,
      "Response metadata must be an object."
    );
  }

  return Object.freeze({
    contractVersion: BRAIN_CONTRACT_VERSION,
    requestId,
    status,
    message,
    intent: intent === null
      ? null
      : validateBrainIntent(intent),
    clarification,
    metadata: Object.freeze({
      ...metadata,
      generatedAt: new Date().toISOString(),
    }),
  });
}

export function createBrainError(
  requestId,
  code,
  message,
  retryable = false
) {
  if (!isNonEmptyString(code) || !isNonEmptyString(message)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_RESPONSE,
      "Error code and message are required."
    );
  }

  return Object.freeze({
    contractVersion: BRAIN_CONTRACT_VERSION,
    requestId: requestId ?? null,
    status: "FAILED",
    error: Object.freeze({
      code,
      message,
      retryable: Boolean(retryable),
    }),
    generatedAt: new Date().toISOString(),
  });
}

export function isValidBrainRequest(input) {
  try {
    createBrainRequest(input);
    return true;
  } catch {
    return false;
  }
}
