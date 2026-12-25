
/**
 * JARVIS AI BRAIN
 * FILE 04: CONTEXT ANALYZER / CONTEXT BUILDER
 *
 * CONNECTS:
 * 01 - Brain Contracts
 * 02 - Brain Configuration
 * 03 - Conversation Memory
 * 05 - Intent Analyzer (through Brain Request)
 * 08 - Central Brain Orchestrator
 *
 * RESPONSIBILITIES:
 * 1. Validate incoming user context.
 * 2. Normalize language and input source.
 * 3. Maintain isolated conversation sessions.
 * 4. Retrieve relevant conversation history.
 * 5. Build a validated central Brain request.
 * 6. Store user and assistant messages safely.
 * 7. Provide conversation history management.
 *
 * SECURITY:
 * - No device actions are executed here.
 * - Conversation history is isolated by session.
 * - Caller-supplied history is never trusted.
 * - Message and history limits are enforced.
 */

import {
  createBrainRequest,
  SUPPORTED_LANGUAGES,
  INPUT_SOURCES,
  BrainContractError,
} from "./brain-contracts.mjs";

import {
  brainConfig,
} from "./brain-config.mjs";

import {
  conversationMemory,
  ConversationMemoryError,
} from "./conversation-memory.mjs";


export class ContextBuilderError extends Error {

  constructor(
    message,
    code = "CONTEXT_BUILDER_ERROR",
    details = {}
  ) {
    super(message);

    this.name = "ContextBuilderError";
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


function normalizeMessage(message) {

  return message
    .normalize("NFC")
    .trim();
}


/* -----------------------------------------
   CONFIGURATION VALIDATION
----------------------------------------- */

function validateConfiguration(config) {

  if (
    !isPlainObject(config) ||
    !isPlainObject(config.limits) ||
    !isPlainObject(config.language)
  ) {
    throw new ContextBuilderError(
      "Valid Brain configuration is required.",
      "INVALID_CONFIG"
    );
  }

  if (
    !Array.isArray(config.language.supported) ||
    !SUPPORTED_LANGUAGES.includes(
      config.language.default
    ) ||
    !config.language.supported.includes(
      config.language.default
    )
  ) {
    throw new ContextBuilderError(
      "Invalid language configuration.",
      "INVALID_LANGUAGE_CONFIG"
    );
  }

  if (
    !Number.isSafeInteger(
      config.limits.maxMessageLength
    ) ||
    config.limits.maxMessageLength < 1
  ) {
    throw new ContextBuilderError(
      "Invalid maximum message length.",
      "INVALID_MESSAGE_LIMIT"
    );
  }

  if (
    !Number.isSafeInteger(
      config.limits.maxHistoryMessages
    ) ||
    config.limits.maxHistoryMessages < 1
  ) {
    throw new ContextBuilderError(
      "Invalid conversation history limit.",
      "INVALID_HISTORY_LIMIT"
    );
  }

  if (
    !Number.isSafeInteger(
      config.limits.maxHistoryMessageLength
    ) ||
    config.limits.maxHistoryMessageLength < 1
  ) {
    throw new ContextBuilderError(
      "Invalid history message length limit.",
      "INVALID_HISTORY_MESSAGE_LIMIT"
    );
  }

  return true;
}


/* -----------------------------------------
   LANGUAGE NORMALIZATION
----------------------------------------- */

function normalizeLanguage(language, config) {

  const normalized = String(
    language ?? config.language.default
  )
    .trim()
    .toUpperCase();

  const supported =
    config.language.supported;

  if (supported.includes(normalized)) {
    return normalized;
  }

  return "UNKNOWN";
}


/* -----------------------------------------
   INPUT SOURCE NORMALIZATION
----------------------------------------- */

function normalizeSource(source) {

  const normalized = String(
    source ?? "TEXT"
  )
    .trim()
    .toUpperCase();

  if (!INPUT_SOURCES.includes(normalized)) {

    throw new ContextBuilderError(
      "Unsupported input source.",
      "INVALID_INPUT_SOURCE",
      { source }
    );
  }

  return normalized;
}


/* -----------------------------------------
   INPUT VALIDATION
----------------------------------------- */

function validateInput(input, config) {

  if (!isPlainObject(input)) {

    throw new ContextBuilderError(
      "Context input must be a plain object.",
      "INVALID_INPUT"
    );
  }

  if (!isNonEmptyString(input.message)) {

    throw new ContextBuilderError(
      "User message cannot be empty.",
      "EMPTY_MESSAGE"
    );
  }

  const message = normalizeMessage(
    input.message
  );

  const maximum =
    config.limits.maxMessageLength;

  if (message.length > maximum) {

    throw new ContextBuilderError(
      "User message exceeds the configured limit.",
      "MESSAGE_TOO_LONG",
      {
        maximum,
        actual: message.length,
      }
    );
  }

  let sessionId = input.sessionId ?? null;

  if (sessionId !== null) {

    if (
      !isNonEmptyString(sessionId) ||
      sessionId.trim().length > 200
    ) {

      throw new ContextBuilderError(
        "Invalid session ID.",
        "INVALID_SESSION_ID"
      );
    }

    sessionId = sessionId.trim();
  }

  return Object.freeze({

    message,

    language: normalizeLanguage(
      input.language,
      config
    ),

    source: normalizeSource(
      input.source
    ),

    sessionId,

    requestId: input.requestId,

    receivedAt: input.receivedAt,
  });
}


/* -----------------------------------------
   MEMORY ERROR NORMALIZATION
----------------------------------------- */

function normalizeMemoryError(
  error,
  fallbackCode
) {

  if (error instanceof ConversationMemoryError) {

    return new ContextBuilderError(
      error.message,
      fallbackCode,
      {
        originalCode: error.code,
        originalDetails: error.details,
      }
    );
  }

  return error;
}


/* -----------------------------------------
   CONTEXT BUILDER
----------------------------------------- */

export class ContextBuilder {

  constructor(options = {}) {

    if (!isPlainObject(options)) {

      throw new ContextBuilderError(
        "Context Builder options must be an object.",
        "INVALID_OPTIONS"
      );
    }

    this.config =
      options.config ?? brainConfig;

    this.memory =
      options.memory ?? conversationMemory;


    /* CONFIGURATION CHECK */

    validateConfiguration(
      this.config
    );


    /* MEMORY CHECK */

    if (
      !this.memory ||
      typeof this.memory.createSession !== "function" ||
      typeof this.memory.hasSession !== "function" ||
      typeof this.memory.appendMessage !== "function" ||
      typeof this.memory.getHistory !== "function" ||
      typeof this.memory.clearHistory !== "function"
    ) {

      throw new ContextBuilderError(
        "Valid Conversation Memory instance is required.",
        "INVALID_MEMORY"
      );
    }
  }


  /* ---------------------------------------
     SESSION MANAGEMENT
  --------------------------------------- */

  ensureSession(sessionId = null) {

    try {

      if (sessionId !== null) {

        if (
          !isNonEmptyString(sessionId) ||
          sessionId.trim().length > 200
        ) {

          throw new ContextBuilderError(
            "Invalid session ID.",
            "INVALID_SESSION_ID"
          );
        }

        const normalizedId =
          sessionId.trim();

        if (
          !this.memory.hasSession(normalizedId)
        ) {

          this.memory.createSession(
            normalizedId
          );
        }

        return normalizedId;
      }


      const session =
        this.memory.createSession();

      if (
        !session ||
        !isNonEmptyString(session.sessionId)
      ) {

        throw new ContextBuilderError(
          "Memory returned an invalid session.",
          "INVALID_CREATED_SESSION"
        );
      }

      return session.sessionId;

    } catch (error) {

      if (error instanceof ContextBuilderError) {
        throw error;
      }

      if (error instanceof ConversationMemoryError) {

        throw normalizeMemoryError(
          error,
          "SESSION_CREATION_FAILED"
        );
      }

      throw error;
    }
  }


  /* ---------------------------------------
     READ CONVERSATION CONTEXT
  --------------------------------------- */

  readHistory(sessionId) {

    try {

      const history =
        this.memory.getHistory(
          sessionId,
          {
            limit:
              this.config.limits.maxHistoryMessages,
          }
        );

      if (!Array.isArray(history)) {

        throw new ContextBuilderError(
          "Conversation Memory returned invalid history.",
          "INVALID_HISTORY_RESULT"
        );
      }

      return history;

    } catch (error) {

      if (error instanceof ContextBuilderError) {
        throw error;
      }

      if (error instanceof ConversationMemoryError) {

        throw normalizeMemoryError(
          error,
          "MEMORY_READ_FAILED"
        );
      }

      throw error;
    }
  }


  /* ---------------------------------------
     BUILD CENTRAL BRAIN REQUEST
  --------------------------------------- */

  build(input = {}) {

    const normalized = validateInput(
      input,
      this.config
    );


    /* STEP 1: GET SESSION */

    const sessionId = this.ensureSession(
      normalized.sessionId
    );


    /* STEP 2: READ PREVIOUS HISTORY */

    const history = this.readHistory(
      sessionId
    );


    /* STEP 3: BUILD VALIDATED REQUEST */

    let request;

    try {

      request = createBrainRequest({

        message: normalized.message,

        language: normalized.language,

        source: normalized.source,

        sessionId,

        requestId: normalized.requestId,

        receivedAt: normalized.receivedAt,

        context: {
          history,
        },
      });

    } catch (error) {

      if (error instanceof BrainContractError) {

        throw new ContextBuilderError(
          error.message,
          "BRAIN_CONTRACT_VALIDATION_FAILED",
          {
            originalCode: error.code,
            details: error.details,
          }
        );
      }

      throw error;
    }


    /* STEP 4: STORE CURRENT USER MESSAGE */

    try {

      this.memory.appendMessage(
        sessionId,
        {
          role: "user",
          content: normalized.message,
        }
      );

    } catch (error) {

      if (error instanceof ConversationMemoryError) {

        throw normalizeMemoryError(
          error,
          "MEMORY_WRITE_FAILED"
        );
      }

      throw error;
    }


    /* STEP 5: RETURN CENTRAL REQUEST */

    return request;
  }


  /* ---------------------------------------
     SAVE ASSISTANT RESPONSE
  --------------------------------------- */

  recordAssistantResponse(
    sessionId,
    message
  ) {

    if (
      !isNonEmptyString(sessionId) ||
      sessionId.trim().length > 200
    ) {

      throw new ContextBuilderError(
        "Session ID is required.",
        "INVALID_SESSION_ID"
      );
    }

    if (!isNonEmptyString(message)) {

      throw new ContextBuilderError(
        "Assistant response cannot be empty.",
        "EMPTY_ASSISTANT_RESPONSE"
      );
    }

    const normalizedMessage =
      normalizeMessage(message);

    if (
      normalizedMessage.length >
      this.config.limits.maxHistoryMessageLength
    ) {

      throw new ContextBuilderError(
        "Assistant response exceeds the history message limit.",
        "ASSISTANT_RESPONSE_TOO_LONG",
        {
          maximum:
            this.config.limits.maxHistoryMessageLength,
          actual: normalizedMessage.length,
        }
      );
    }

    try {

      return this.memory.appendMessage(

        sessionId.trim(),

        {
          role: "assistant",
          content: normalizedMessage,
        }
      );

    } catch (error) {

      if (error instanceof ConversationMemoryError) {

        throw normalizeMemoryError(
          error,
          "MEMORY_WRITE_FAILED"
        );
      }

      throw error;
    }
  }


  /* ---------------------------------------
     READ CONVERSATION HISTORY
  --------------------------------------- */

  getConversationHistory(
    sessionId,
    options = {}
  ) {

    if (
      !isNonEmptyString(sessionId) ||
      sessionId.trim().length > 200
    ) {

      throw new ContextBuilderError(
        "Session ID is required.",
        "INVALID_SESSION_ID"
      );
    }

    if (!isPlainObject(options)) {

      throw new ContextBuilderError(
        "History options must be an object.",
        "INVALID_HISTORY_OPTIONS"
      );
    }

    const requestedLimit =
      options.limit ??
      this.config.limits.maxHistoryMessages;

    if (
      !Number.isSafeInteger(requestedLimit) ||
      requestedLimit < 0
    ) {

      throw new ContextBuilderError(
        "Invalid conversation history limit.",
        "INVALID_HISTORY_LIMIT"
      );
    }

    const limit = Math.min(
      requestedLimit,
      this.config.limits.maxHistoryMessages
    );

    try {

      return this.memory.getHistory(
        sessionId.trim(),
        { limit }
      );

    } catch (error) {

      if (error instanceof ConversationMemoryError) {

        throw normalizeMemoryError(
          error,
          "MEMORY_READ_FAILED"
        );
      }

      throw error;
    }
  }


  /* ---------------------------------------
     CLEAR CONVERSATION HISTORY
  --------------------------------------- */

  clearConversation(sessionId) {

    if (
      !isNonEmptyString(sessionId) ||
      sessionId.trim().length > 200
    ) {

      throw new ContextBuilderError(
        "Session ID is required.",
        "INVALID_SESSION_ID"
      );
    }

    try {

      return this.memory.clearHistory(
        sessionId.trim()
      );

    } catch (error) {

      if (error instanceof ConversationMemoryError) {

        throw normalizeMemoryError(
          error,
          "MEMORY_CLEAR_FAILED"
        );
      }

      throw error;
    }
  }
}


/* -----------------------------------------
   FACTORY
----------------------------------------- */

export function createContextBuilder(
  options = {}
) {

  return new ContextBuilder(options);
}


/* -----------------------------------------
   DEFAULT CENTRAL CONTEXT BUILDER
----------------------------------------- */

export const contextBuilder =
  createContextBuilder();
