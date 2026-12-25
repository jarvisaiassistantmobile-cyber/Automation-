
/**
 * JARVIS AI BRAIN
 * FILE 04: CONTEXT BUILDER
 *
 * Connects:
 * File 01 - Brain Contracts
 * File 02 - Brain Configuration
 * File 03 - Conversation Memory
 *
 * Responsibility:
 * Build a validated AI Brain request using
 * user input, language, session and conversation history.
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


function isNonEmptyString(value) {
  return (
    typeof value === "string" &&
    value.trim().length > 0
  );
}


function normalizeLanguage(language, config) {
  const normalized = String(
    language ?? config.language.default
  ).trim().toUpperCase();

  const supported =
    config.language.supported ??
    SUPPORTED_LANGUAGES;

  if (supported.includes(normalized)) {
    return normalized;
  }

  return "UNKNOWN";
}


function normalizeSource(source) {
  const normalized = String(
    source ?? "TEXT"
  ).trim().toUpperCase();

  if (INPUT_SOURCES.includes(normalized)) {
    return normalized;
  }

  throw new ContextBuilderError(
    "Unsupported input source.",
    "INVALID_INPUT_SOURCE",
    { source }
  );
}


function validateInput(input, config) {
  if (
    !input ||
    typeof input !== "object" ||
    Array.isArray(input)
  ) {
    throw new ContextBuilderError(
      "Context input must be an object.",
      "INVALID_INPUT"
    );
  }

  if (!isNonEmptyString(input.message)) {
    throw new ContextBuilderError(
      "User message cannot be empty.",
      "EMPTY_MESSAGE"
    );
  }

  const maximum =
    config.limits.maxMessageLength;

  if (input.message.length > maximum) {
    throw new ContextBuilderError(
      "User message exceeds the configured limit.",
      "MESSAGE_TOO_LONG",
      {
        maximum,
        actual: input.message.length,
      }
    );
  }

  return {
    message: input.message.trim(),

    language: normalizeLanguage(
      input.language,
      config
    ),

    source: normalizeSource(input.source),
  };
}


export class ContextBuilder {
  constructor(options = {}) {
    this.config =
      options.config ?? brainConfig;

    this.memory =
      options.memory ?? conversationMemory;


    // CONFIGURATION VALIDATION

    if (
      !this.config ||
      !this.config.limits ||
      !this.config.language ||
      !Array.isArray(this.config.language.supported) ||
      !SUPPORTED_LANGUAGES.includes(
        this.config.language.default
      ) ||
      !this.config.language.supported.includes(
        this.config.language.default
      ) ||
      !Number.isSafeInteger(
        this.config.limits.maxMessageLength
      ) ||
      this.config.limits.maxMessageLength < 1 ||
      !Number.isSafeInteger(
        this.config.limits.maxHistoryMessages
      ) ||
      this.config.limits.maxHistoryMessages < 1
    ) {
      throw new ContextBuilderError(
        "Valid Brain configuration is required.",
        "INVALID_CONFIG"
      );
    }


    // MEMORY VALIDATION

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


  // SESSION MANAGEMENT

  ensureSession(sessionId = null) {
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

      const normalizedId = sessionId.trim();

      if (!this.memory.hasSession(normalizedId)) {
        this.memory.createSession(normalizedId);
      }

      return normalizedId;
    }

    const session =
      this.memory.createSession();

    return session.sessionId;
  }


  // BUILD CENTRAL BRAIN REQUEST

  build(input = {}) {
    const normalized = validateInput(
      input,
      this.config
    );

    const sessionId = this.ensureSession(
      input.sessionId ?? null
    );

    let history;

    try {
      history = this.memory.getHistory(
        sessionId,
        {
          limit:
            this.config.limits.maxHistoryMessages,
        }
      );
    } catch (error) {
      if (error instanceof ConversationMemoryError) {
        throw new ContextBuilderError(
          error.message,
          "MEMORY_READ_FAILED",
          {
            originalCode: error.code,
          }
        );
      }

      throw error;
    }

    let request;

    try {
      request = createBrainRequest({
        message: normalized.message,
        language: normalized.language,
        source: normalized.source,
        sessionId,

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


    // SAVE USER MESSAGE

    try {
      this.memory.appendMessage(sessionId, {
        role: "user",
        content: normalized.message,
      });

    } catch (error) {
      if (error instanceof ConversationMemoryError) {
        throw new ContextBuilderError(
          error.message,
          "MEMORY_WRITE_FAILED",
          {
            originalCode: error.code,
          }
        );
      }

      throw error;
    }

    return request;
  }


  // SAVE ASSISTANT RESPONSE

  recordAssistantResponse(sessionId, message) {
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

    try {
      return this.memory.appendMessage(
        sessionId.trim(),
        {
          role: "assistant",
          content: message,
        }
      );

    } catch (error) {
      if (error instanceof ConversationMemoryError) {
        throw new ContextBuilderError(
          error.message,
          "MEMORY_WRITE_FAILED",
          {
            originalCode: error.code,
          }
        );
      }

      throw error;
    }
  }


  // READ CONVERSATION HISTORY

  getConversationHistory(sessionId, options = {}) {
    if (!isNonEmptyString(sessionId)) {
      throw new ContextBuilderError(
        "Session ID is required.",
        "INVALID_SESSION_ID"
      );
    }

    try {
      return this.memory.getHistory(
        sessionId,
        options
      );

    } catch (error) {
      if (error instanceof ConversationMemoryError) {
        throw new ContextBuilderError(
          error.message,
          "MEMORY_READ_FAILED",
          {
            originalCode: error.code,
          }
        );
      }

      throw error;
    }
  }


  // CLEAR CONVERSATION HISTORY

  clearConversation(sessionId) {
    if (!isNonEmptyString(sessionId)) {
      throw new ContextBuilderError(
        "Session ID is required.",
        "INVALID_SESSION_ID"
      );
    }

    try {
      return this.memory.clearHistory(
        sessionId
      );

    } catch (error) {
      if (error instanceof ConversationMemoryError) {
        throw new ContextBuilderError(
          error.message,
          "MEMORY_CLEAR_FAILED",
          {
            originalCode: error.code,
          }
        );
      }

      throw error;
    }
  }
}


// FACTORY

export function createContextBuilder(options = {}) {
  return new ContextBuilder(options);
}


// DEFAULT CENTRAL CONTEXT BUILDER

export const contextBuilder =
  createContextBuilder();
