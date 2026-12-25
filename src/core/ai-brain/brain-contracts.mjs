
/**
 * JARVIS AI BRAIN
 * FILE 01: SHARED CONTRACTS + STRUCTURED INTENT
 *
 * CENTRAL CONTRACT FOR ALL BRAIN MODULES
 *
 * CONNECTS:
 * 01 - Brain Contracts
 * 02 - Brain Configuration
 * 03 - Conversation Memory
 * 04 - Context Builder
 * 05 - Intent Classifier
 * 06 - Backend Client
 * 07 - Reasoning Engine
 * 08 - Brain Orchestrator
 * 09 - Assumption Detector
 * 10 - Strategy Recommender
 *
 * RESPONSIBILITIES:
 * 1. Define shared data structures.
 * 2. Validate Brain requests.
 * 3. Validate structured user intent.
 * 4. Validate entities, slots and constraints.
 * 5. Represent missing information.
 * 6. Represent uncertainty and risk.
 * 7. Preserve backward compatibility.
 *
 * SECURITY:
 * This module validates data only.
 * It never executes device actions.
 */

export const BRAIN_CONTRACT_VERSION = "1.1.0";

export const STRUCTURED_INTENT_VERSION = "1.0.0";


/* -----------------------------------------
   SUPPORTED VALUES
----------------------------------------- */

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

export const INTENT_CONFIDENCE_BANDS = Object.freeze([
  "LOW",
  "MEDIUM",
  "HIGH",
  "UNASSESSED",
]);

export const INTENT_RISK_LEVELS = Object.freeze([
  "LOW",
  "MEDIUM",
  "HIGH",
  "CRITICAL",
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


/* -----------------------------------------
   ERROR CLASS
----------------------------------------- */

export class BrainContractError extends Error {
  constructor(
    code,
    message,
    details = null
  ) {
    super(message);

    this.name = "BrainContractError";
    this.code = code;
    this.details = details;
  }
}


/* -----------------------------------------
   BASIC VALIDATION
----------------------------------------- */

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


function validateStringArray(
  value,
  field
) {
  if (
    !Array.isArray(value) ||
    !value.every(
      (item) => typeof item === "string"
    )
  ) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_INTENT,
      `${field} must be an array of strings.`,
      { field }
    );
  }

  return Object.freeze(
    value.map((item) => item.trim())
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


/* -----------------------------------------
   HISTORY VALIDATION
----------------------------------------- */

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


/* -----------------------------------------
   STRUCTURED ENTITY VALIDATION
----------------------------------------- */

/**
 * Entity format:
 *
 * {
 *   name: "recipient",
 *   type: "PERSON",
 *   value: "Mother",
 *   confirmed: true,
 *   source: "USER_MESSAGE"
 * }
 */

function validateStructuredEntity(
  entity,
  index
) {
  if (!isPlainObject(entity)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_INTENT,
      "Structured entity must be an object.",
      { index }
    );
  }

  if (
    !isNonEmptyString(entity.name) ||
    !isNonEmptyString(entity.type)
  ) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_INTENT,
      "Structured entity requires name and type.",
      { index }
    );
  }

  if (
    entity.value !== null &&
    entity.value !== undefined &&
    typeof entity.value !== "string" &&
    typeof entity.value !== "number" &&
    typeof entity.value !== "boolean"
  ) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_INTENT,
      "Structured entity value must be a string, number, boolean or null.",
      { index }
    );
  }

  if (
    entity.confirmed !== undefined &&
    typeof entity.confirmed !== "boolean"
  ) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_INTENT,
      "Entity confirmed must be boolean.",
      { index }
    );
  }

  const source =
    entity.source ?? "UNSPECIFIED";

  if (!isNonEmptyString(source)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_INTENT,
      "Entity source must be a non-empty string.",
      { index }
    );
  }

  return Object.freeze({
    name: entity.name.trim(),
    type: entity.type.trim(),

    value: entity.value ?? null,

    confirmed:
      entity.confirmed === true,

    source: source.trim(),
  });
}


/* -----------------------------------------
   STRUCTURED SLOT VALIDATION
----------------------------------------- */

/**
 * Slots are key-value information.
 *
 * Example:
 * {
 *   action: "SEND_MESSAGE",
 *   recipient: "Mother",
 *   time: "Tomorrow morning"
 * }
 */

function validateSlots(slots) {
  if (!isPlainObject(slots)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_INTENT,
      "Structured slots must be an object."
    );
  }

  const result = {};

  for (const [key, value] of Object.entries(slots)) {
    if (!isNonEmptyString(key)) {
      throw new BrainContractError(
        ERROR_CODES.INVALID_INTENT,
        "Slot key cannot be empty."
      );
    }

    if (
      value !== null &&
      typeof value !== "string" &&
      typeof value !== "number" &&
      typeof value !== "boolean"
    ) {
      throw new BrainContractError(
        ERROR_CODES.INVALID_INTENT,
        "Slot values must be primitive values or null.",
        { key }
      );
    }

    result[key.trim()] = value;
  }

  return Object.freeze(result);
}


/* -----------------------------------------
   MISSING INFORMATION VALIDATION
----------------------------------------- */

/**
 * Example:
 *
 * {
 *   field: "messageContent",
 *   reason: "Message content is missing",
 *   question: "What message should I send?",
 *   required: true
 * }
 */

function validateMissingInformation(
  item,
  index
) {
  if (!isPlainObject(item)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_INTENT,
      "Missing information item must be an object.",
      { index }
    );
  }

  if (!isNonEmptyString(item.field)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_INTENT,
      "Missing information field is required.",
      { index }
    );
  }

  if (
    item.reason !== undefined &&
    typeof item.reason !== "string"
  ) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_INTENT,
      "Missing information reason must be a string.",
      { index }
    );
  }

  if (
    item.question !== undefined &&
    typeof item.question !== "string"
  ) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_INTENT,
      "Missing information question must be a string.",
      { index }
    );
  }

  if (
    item.required !== undefined &&
    typeof item.required !== "boolean"
  ) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_INTENT,
      "Missing information required must be boolean.",
      { index }
    );
  }

  return Object.freeze({
    field: item.field.trim(),

    reason: item.reason ?? "",

    question: item.question ?? "",

    required: item.required === true,
  });
}


/* -----------------------------------------
   CONFIDENCE VALIDATION
----------------------------------------- */

function validateConfidence(confidence) {
  if (!isPlainObject(confidence)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_INTENT,
      "Confidence must be an object."
    );
  }

  const band =
    confidence.band ?? "UNASSESSED";

  if (!INTENT_CONFIDENCE_BANDS.includes(band)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_INTENT,
      "Unsupported confidence band.",
      { band }
    );
  }

  const rationale = validateStringArray(
    confidence.rationale ?? [],
    "confidence.rationale"
  );

  return Object.freeze({
    band,
    rationale,
  });
}


/* -----------------------------------------
   STRUCTURED INTENT CREATOR
----------------------------------------- */

/**
 * This function validates and normalizes
 * structured intent information.
 *
 * It does not infer missing values.
 */

export function createStructuredIntent(
  input = {}
) {
  if (!isPlainObject(input)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_INTENT,
      "Structured intent must be a plain object."
    );
  }

  const entities = input.entities ?? [];

  if (!Array.isArray(entities)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_INTENT,
      "Structured entities must be an array."
    );
  }

  const missingInformation =
    input.missingInformation ?? [];

  if (!Array.isArray(missingInformation)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_INTENT,
      "Missing information must be an array."
    );
  }

  const constraints = validateStringArray(
    input.constraints ?? [],
    "structured.constraints"
  );

  const confidence = validateConfidence(
    input.confidence ?? {
      band: "UNASSESSED",
      rationale: [],
    }
  );

  const riskLevel =
    input.riskLevel ?? "LOW";

  if (!INTENT_RISK_LEVELS.includes(riskLevel)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_INTENT,
      "Unsupported intent risk level.",
      { riskLevel }
    );
  }

  return Object.freeze({
    version: STRUCTURED_INTENT_VERSION,

    entities: Object.freeze(
      entities.map(validateStructuredEntity)
    ),

    slots: validateSlots(
      input.slots ?? {}
    ),

    constraints,

    missingInformation: Object.freeze(
      missingInformation.map(
        validateMissingInformation
      )
    ),

    confidence,

    riskLevel,
  });
}


/* -----------------------------------------
   BRAIN REQUEST CREATOR
----------------------------------------- */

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

  const language =
    input.language ?? "UNKNOWN";

  if (!SUPPORTED_LANGUAGES.includes(language)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_LANGUAGE,
      "Unsupported language.",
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

  if (!isPlainObject(context)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_CONTEXT,
      "Context must be a plain object."
    );
  }

  const history = validateHistory(
    context.history ?? []
  );

  const requestId =
    input.requestId ?? createId();

  if (!isNonEmptyString(requestId)) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_REQUEST,
      "Invalid request ID."
    );
  }

  const receivedAt =
    input.receivedAt ??
    new Date().toISOString();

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


/* -----------------------------------------
   BRAIN INTENT VALIDATOR
----------------------------------------- */

/**
 * Backward compatibility:
 *
 * Existing modules can continue sending:
 * type, goal, entities, constraints,
 * assumptions, uncertainty and
 * clarificationRequired.
 *
 * Structured intent is optional until
 * the Intent Analyzer starts supplying it.
 */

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

  const result = {
    type: intent.type,
    goal: intent.goal.trim(),

    entities: validateStringArray(
      intent.entities ?? [],
      "entities"
    ),

    constraints: validateStringArray(
      intent.constraints ?? [],
      "constraints"
    ),

    assumptions: validateStringArray(
      intent.assumptions ?? [],
      "assumptions"
    ),

    uncertainty: validateStringArray(
      intent.uncertainty ?? [],
      "uncertainty"
    ),

    clarificationRequired:
      intent.clarificationRequired === true,
  };

  if (
    intent.clarificationRequired !== undefined &&
    typeof intent.clarificationRequired !== "boolean"
  ) {
    throw new BrainContractError(
      ERROR_CODES.INVALID_INTENT,
      "clarificationRequired must be boolean."
    );
  }

  if (intent.structured !== undefined) {
    result.structured = createStructuredIntent(
      intent.structured
    );
  }

  return Object.freeze(result);
}


/* -----------------------------------------
   BRAIN RESPONSE CREATOR
----------------------------------------- */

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


/* -----------------------------------------
   BRAIN ERROR CREATOR
----------------------------------------- */

export function createBrainError(
  requestId,
  code,
  message,
  retryable = false
) {
  if (
    !isNonEmptyString(code) ||
    !isNonEmptyString(message)
  ) {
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


/* -----------------------------------------
   REQUEST VALIDITY CHECK
----------------------------------------- */

export function isValidBrainRequest(input) {
  try {
    createBrainRequest(input);
    return true;
  } catch {
    return false;
  }
}


/* -----------------------------------------
   INTENT VALIDITY CHECK
----------------------------------------- */

export function isValidBrainIntent(input) {
  try {
    validateBrainIntent(input);
    return true;
  } catch {
    return false;
  }
}
