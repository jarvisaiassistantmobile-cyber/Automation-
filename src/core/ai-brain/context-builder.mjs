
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
  constructor(message, code = "CONTEXT_BUILDER_ERROR", details = {}) {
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

function normalizeLanguage(language) {
  const normalized = String(
    language ?? brainConfig.language.default
  ).trim().toUpperCase();

  if (SUPPORTED_LANGUAGES.includes(normalized)) {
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

function validateInput(input) {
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

  if (
    input.message.length >
    brainConfig.limits.maxMessageLength
  ) {
    throw new ContextBuilderError(
      "User message exceeds the configured limit.",
      "MESSAGE_TOO_LONG",
      {
        maximum: brainConfig.limits.maxMessageLength,
        actual: input.message.length,
      }
    );
  }

  return {
    message: input.message.trim(),
    language: normalizeLanguage(input.language),
    source: normalizeSource(input.source),
  };
}

export class ContextBuilder {
  constructor(options = {}) {
    this.config = options.config ?? brainConfig;

    this.memory =
      options.memory ?? conversationMemory;

    if (
      !this.config ||
      !this.config.limits ||
      !this.config.language
    ) {
      throw new ContextBuilderError(
        "Valid Brain configuration is required.",
        "INVALID_CONFIG"
      );
    }

    if (
      !this.memory ||
      typeof this.memory.createSession !== "function" ||
      typeof this.memory.appendMessage !== "function" ||
      typeof this.memory.getHistory !== "function"
    ) {
      throw new ContextBuilderError(
        "Valid Conversation Memory instance is required.",
        "INVALID_MEMORY"
      );
    }
  }

  ensureSession(sessionId = null) {
    if (sessionId !== null) {
      if (!isNonEmptyString(sessionId)) {
        throw new ContextBuilderError(
          "Invalid session ID.",
          "INVALID_SESSION_ID"
        );
      }

      if (!this.memory.hasSession(sessionId)) {
        this.memory.createSession(sessionId);
      }

      return sessionId;
    }

    const session = this.memory.createSession();

    return session.sessionId;
  }

  build(input = {}) {
    const normalized = validateInput(input);

    const sessionId = this.ensureSession(
      input.sessionId ?? null
    );

    const history = this.memory.getHistory(
      sessionId,
      {
        limit: this.config.limits.maxHistoryMessages,
      }
    );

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

  recordAssistantResponse(sessionId, message) {
    if (!isNonEmptyString(sessionId)) {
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
      return this.memory.appendMessage(sessionId, {
        role: "assistant",
        content: message,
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
  }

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

  clearConversation(sessionId) {
    if (!isNonEmptyString(sessionId)) {
      throw new ContextBuilderError(
        "Session ID is required.",
        "INVALID_SESSION_ID"
      );
    }

    try {
      return this.memory.clearHistory(sessionId);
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

export function createContextBuilder(options = {}) {
  return new ContextBuilder(options);
}

export const contextBuilder =
  createContextBuilder();
