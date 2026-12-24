
/**
 * JARVIS AI BRAIN
 * Shared Contracts
 *
 * File:
 * src/core/ai-brain/brain-contracts.mjs
 *
 * Purpose:
 * Define the common request, response, language,
 * intent and error contracts used by the AI Brain.
 *
 * This file does not call external APIs.
 * This file does not execute tools.
 */

export const BRAIN_CONTRACT_VERSION = "1.0.0";

export const SUPPORTED_LANGUAGES = Object.freeze([
  "TELUGU",
  "ENGLISH",
  "MIXED_TE_EN",
  "UNKNOWN"
]);

export const INPUT_SOURCES = Object.freeze([
  "TEXT",
  "VOICE",
  "SYSTEM"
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
  "UNKNOWN"
]);

export const BRAIN_STATUSES = Object.freeze([
  "RECEIVED",
  "PROCESSING",
  "NEEDS_CLARIFICATION",
  "READY",
  "COMPLETED",
  "FAILED"
]);

export const ERROR_CODES = Object.freeze({
  INVALID_REQUEST: "BRAIN_INVALID_REQUEST",
  EMPTY_MESSAGE: "BRAIN_EMPTY_MESSAGE",
  INVALID_LANGUAGE: "BRAIN_INVALID_LANGUAGE",
  INVALID_CONTEXT: "BRAIN_INVALID_CONTEXT",
  INVALID_INTENT: "BRAIN_INVALID_INTENT",
  PROCESSING_FAILED: "BRAIN_PROCESSING_FAILED",
  BACKEND_UNAVAILABLE: "BRAIN_BACKEND_UNAVAILABLE",
  TIMEOUT: "BRAIN_TIMEOUT"
});

export class BrainContractError extends Error {
  constructor(code, message, details = null) {
    super(message);

    this.name = "BrainContractError";
    this.code = code;
    this.details = details;
  }
}

function isNonEmptyString(value) {
  return (
    typeof value === "string" &&
    value.trim().length > 0
  );
}

function isValidTimestamp(value) {
  return (
    typeof value === "string" &&
    !Number.isNaN(Date.parse(value))
  );
}

function isValidStringArray(value) {
  return (
    Array.isArray(value) &&
    value.every(item => typeof item === "string")
  );
}

/**
 * Create a validated Brain request.
 */
export function createBrainRequest(input = {}) {
  if (!input || typeof input !== "object") {
    throw new BrainContractError(
      ERROR_CODES.INVALID_REQUEST,
      "Brain request must be an object."
    );
  }

  const message = input.message;

  if (!isNonEmptyString(message)) {
    throw new BrainContractError(
      ERROR_CODES.EMPTY_MESSAGE,
      "User message cannot be empty."
    );
  }

  const language =
    input.language ?? "UNKNOWN";

  if (!SUPPORTED_LANGUAGES.includes(language)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_LANGUAGE,
      "Unsupported language classification.",
      { language }
    );
  }

  const source =
    input.source ?? "TEXT";

  if (!INPUT_SOURCES.includes(source)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_REQUEST,
      "Unsupported input source.",
      { source }
    );
  }

  const sessionId =
    input.sessionId ?? null;

  if (
    sessionId !== null &&
    !isNonEmptyString(sessionId)
  ) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_CONTEXT,
      "Invalid session identifier."
    );
  }

  const context =
    input.context ?? {};

  if (
    !context ||
    typeof context !== "object" ||
    Array.isArray(context)
  ) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_CONTEXT,
      "Context must be an object."
    );
  }

  const history =
    context.history ?? [];

  if (!Array.isArray(history)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_CONTEXT,
      "Conversation history must be an array."
    );
  }

  for (const item of history) {
    if (
      !item ||
      typeof item !== "object" ||
      !["user", "assistant"].includes(item.role) ||
      !isNonEmptyString(item.content)
    ) {
      throw new BrainContractError(
        ERROR_CODES.INVALID_CONTEXT,
        "Invalid conversation history item."
      );
    }
  }

  return Object.freeze({
    contractVersion: BRAIN_CONTRACT_VERSION,

    requestId:
      input.requestId ?? crypto.randomUUID(),

    sessionId,

    source,

    originalMessage: message,

    language,

    context: Object.freeze({
      history: Object.freeze(
        history.map(item =>
          Object.freeze({
            role: item.role,
            content: item.content
          })
        )
      )
    }),

    receivedAt:
      input.receivedAt ?? new Date().toISOString()
  });
}

/**
 * Validate a structured intent.
 */
export function validateBrainIntent(intent) {
  if (
    !intent ||
    typeof intent !== "object" ||
    Array.isArray(intent)
  ) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_INTENT,
      "Intent must be an object."
    );
  }

  if (
    !INTENT_TYPES.includes(intent.type)
  ) {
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

  return Object.freeze({
    type: intent.type,
    goal: intent.goal,
    entities: Array.isArray(intent.entities)
      ? [...intent.entities]
      : [],
    constraints: Array.isArray(intent.constraints)
      ? [...intent.constraints]
      : [],
    assumptions: Array.isArray(intent.assumptions)
      ? [...intent.assumptions]
      : [],
    uncertainty: Array.isArray(intent.uncertainty)
      ? [...intent.uncertainty]
      : [],
    clarificationRequired:
      Boolean(intent.clarificationRequired)
  });
}

/**
 * Create a standard Brain response.
 */
export function createBrainResponse({
  requestId,
  status,
  message,
  intent = null,
  clarification = null,
  metadata = {}
}) {
  if (!isNonEmptyString(requestId)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_REQUEST,
      "Response requestId is required."
    );
  }

  if (!BRAIN_STATUSES.includes(status)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_REQUEST,
      "Invalid Brain response status.",
      { status }
    );
  }

  if (!isNonEmptyString(message)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_REQUEST,
      "Brain response message is required."
    );
  }

  const validatedIntent =
    intent === null
      ? null
      : validateBrainIntent(intent);

  return Object.freeze({
    contractVersion: BRAIN_CONTRACT_VERSION,

    requestId,

    status,

    message,

    intent: validatedIntent,

    clarification,

    metadata: Object.freeze({
      ...metadata,
      generatedAt: new Date().toISOString()
    })
  });
}

/**
 * Create a standard Brain error response.
 */
export function createBrainError(
  requestId,
  code,
  message,
  retryable = false
) {
  return Object.freeze({
    contractVersion: BRAIN_CONTRACT_VERSION,

    requestId: requestId ?? null,

    status: "FAILED",

    error: Object.freeze({
      code,
      message,
      retryable: Boolean(retryable)
    }),

    generatedAt: new Date().toISOString()
  });
}

/**
 * Check whether an object is a valid Brain request.
 */
export function isValidBrainRequest(input) {
  try {
    createBrainRequest(input);
    return true;
  } catch {
    return false;
  }
}
