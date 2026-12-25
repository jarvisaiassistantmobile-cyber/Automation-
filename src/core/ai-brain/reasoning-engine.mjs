
/**
 * JARVIS AI BRAIN
 * FILE 07: REASONING ENGINE
 *
 * Connects:
 * File 01 - Brain Contracts
 * File 02 - Brain Configuration
 * File 03 - Conversation Memory (through Context)
 * File 04 - Context Builder (through Orchestrator)
 * File 05 - Intent Classifier
 * File 06 - Backend Client
 *
 * Responsibilities:
 * 1. Analyze user requests.
 * 2. Preserve session and conversation context.
 * 3. Identify user intent.
 * 4. Detect requests requiring clarification.
 * 5. Obtain AI responses from the backend.
 * 6. Return structured reasoning results.
 *
 * SECURITY:
 * This module does not execute device actions,
 * authorize permissions, or run automations.
 */

import {
  brainConfig,
} from "./brain-config.mjs";

import {
  SUPPORTED_LANGUAGES,
  INPUT_SOURCES,
  MEMORY_ROLES,
} from "./brain-contracts.mjs";

import {
  intentClassifier,
  IntentClassifierError,
} from "./intent-classifier.mjs";

import {
  backendClient,
  BackendClientError,
} from "./backend-client.mjs";


export class ReasoningEngineError extends Error {
  constructor(
    message,
    code = "REASONING_ENGINE_ERROR",
    details = {},
    retryable = false
  ) {
    super(message);

    this.name = "ReasoningEngineError";
    this.code = code;
    this.details = details;
    this.retryable = Boolean(retryable);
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


function normalizeContext(context, config) {
  const value = context ?? {};

  if (!isPlainObject(value)) {
    throw new ReasoningEngineError(
      "Conversation context must be an object.",
      "INVALID_CONTEXT"
    );
  }

  const history = value.history ?? [];

  if (!Array.isArray(history)) {
    throw new ReasoningEngineError(
      "Conversation history must be an array.",
      "INVALID_HISTORY"
    );
  }

  if (
    history.length >
    config.limits.maxHistoryMessages
  ) {
    throw new ReasoningEngineError(
      "Conversation history exceeds the configured limit.",
      "HISTORY_TOO_LONG"
    );
  }

  const normalizedHistory = history.map(
    (item, index) => {
      if (
        !isPlainObject(item) ||
        !MEMORY_ROLES.includes(item.role) ||
        !isNonEmptyString(item.content)
      ) {
        throw new ReasoningEngineError(
          "Invalid conversation history item.",
          "INVALID_HISTORY_ITEM",
          { index }
        );
      }

      const content = item.content.trim();

      if (
        content.length >
        config.limits.maxHistoryMessageLength
      ) {
        throw new ReasoningEngineError(
          "Conversation history message exceeds the configured limit.",
          "HISTORY_MESSAGE_TOO_LONG",
          {
            index,
            maximum:
              config.limits.maxHistoryMessageLength,
            actual: content.length,
          }
        );
      }

      return Object.freeze({
        role: item.role,
        content,
      });
    }
  );

  return Object.freeze({
    history: Object.freeze(normalizedHistory),
  });
}


function normalizeRequest(input, config) {
  if (!isPlainObject(input)) {
    throw new ReasoningEngineError(
      "A valid reasoning request object is required.",
      "INVALID_REQUEST"
    );
  }

  const message =
    input.originalMessage ??
    input.message;

  if (!isNonEmptyString(message)) {
    throw new ReasoningEngineError(
      "User message cannot be empty.",
      "EMPTY_MESSAGE"
    );
  }

  const originalMessage = message.trim();

  if (
    originalMessage.length >
    config.limits.maxMessageLength
  ) {
    throw new ReasoningEngineError(
      "User message exceeds the configured limit.",
      "MESSAGE_TOO_LONG"
    );
  }

  const language = input.language ?? "UNKNOWN";

  if (!SUPPORTED_LANGUAGES.includes(language)) {
    throw new ReasoningEngineError(
      "Unsupported request language.",
      "INVALID_LANGUAGE",
      { language }
    );
  }

  const source = input.source ?? "TEXT";

  if (!INPUT_SOURCES.includes(source)) {
    throw new ReasoningEngineError(
      "Unsupported request source.",
      "INVALID_SOURCE",
      { source }
    );
  }

  const sessionId = input.sessionId ?? null;

  if (
    sessionId !== null &&
    !isNonEmptyString(sessionId)
  ) {
    throw new ReasoningEngineError(
      "Invalid session identifier.",
      "INVALID_SESSION_ID"
    );
  }

  const context = normalizeContext(
    input.context,
    config
  );

  return Object.freeze({
    requestId: input.requestId ?? null,
    sessionId,
    originalMessage,
    language,
    source,
    context,
  });
}


function createClarificationResult(
  request,
  intent
) {
  const message =
    "మీరు చెప్పిన అభ్యర్థనను పూర్తిగా అర్థం చేసుకోవడానికి " +
    "మరిన్ని వివరాలు కావాలి. దయచేసి మీరు కోరుకున్న పనిని " +
    "కొంచెం స్పష్టంగా వివరించగలరా?";

  return Object.freeze({
    requestId: request.requestId,
    sessionId: request.sessionId,
    status: "NEEDS_CLARIFICATION",
    intent,
    message,

    clarification: Object.freeze({
      required: true,
      reason: "INTENT_NOT_CONFIDENTLY_IDENTIFIED",
    }),

    contextMessages:
      request.context.history.length,

    backendUsed: false,
    actionExecuted: false,
  });
}


export class ReasoningEngine {
  constructor(options = {}) {
    this.config =
      options.config ?? brainConfig;

    this.classifier =
      options.classifier ?? intentClassifier;

    this.backend =
      options.backendClient ?? backendClient;

    if (
      !this.config ||
      !this.config.features ||
      typeof this.config.features.reasoning !== "boolean" ||
      !this.config.limits
    ) {
      throw new ReasoningEngineError(
        "Valid Brain configuration is required.",
        "INVALID_CONFIG"
      );
    }

    if (
      !this.classifier ||
      typeof this.classifier.classify !== "function"
    ) {
      throw new ReasoningEngineError(
        "Valid Intent Classifier is required.",
        "INVALID_CLASSIFIER"
      );
    }

    if (
      !this.backend ||
      typeof this.backend.sendMessage !== "function"
    ) {
      throw new ReasoningEngineError(
        "Valid Backend Client is required.",
        "INVALID_BACKEND_CLIENT"
      );
    }
  }


  analyze(input) {
    if (!this.config.features.reasoning) {
      throw new ReasoningEngineError(
        "Reasoning Engine is disabled.",
        "FEATURE_DISABLED"
      );
    }

    const request = normalizeRequest(
      input,
      this.config
    );

    let intent;

    try {
      intent = this.classifier.classify({
        originalMessage: request.originalMessage,
        language: request.language,
        source: request.source,
        sessionId: request.sessionId,
      });

    } catch (error) {
      if (error instanceof IntentClassifierError) {
        throw new ReasoningEngineError(
          error.message,
          "INTENT_ANALYSIS_FAILED",
          {
            originalCode: error.code,
            details: error.details,
          }
        );
      }

      throw error;
    }

    if (
      !intent ||
      typeof intent !== "object" ||
      typeof intent.clarificationRequired !== "boolean"
    ) {
      throw new ReasoningEngineError(
        "Intent Classifier returned an invalid result.",
        "INVALID_INTENT_RESULT"
      );
    }

    return Object.freeze({
      request,
      intent,
      clarificationRequired:
        intent.clarificationRequired,
    });
  }


  async reason(input, options = {}) {
    const analysis = this.analyze(input);

    const {
      request,
      intent,
      clarificationRequired,
    } = analysis;

    if (clarificationRequired) {
      return createClarificationResult(
        request,
        intent
      );
    }

    try {
      /*
       * Preserve the complete Brain request
       * when handing it to the Backend Client.
       *
       * Current Backend Client sends only
       * originalMessage to the existing /chat API.
       *
       * Language, session and history are retained
       * here, but are not yet transmitted to the
       * remote Worker until its API contract is verified.
       */

      const backendResult =
        await this.backend.sendMessage(
          {
            requestId: request.requestId,
            sessionId: request.sessionId,
            originalMessage:
              request.originalMessage,
            language: request.language,
            source: request.source,
            context: request.context,
          },
          options
        );

      if (
        !backendResult ||
        typeof backendResult.reply !== "string" ||
        backendResult.reply.trim().length === 0
      ) {
        throw new ReasoningEngineError(
          "Backend returned an invalid reasoning response.",
          "INVALID_BACKEND_RESPONSE"
        );
      }

      return Object.freeze({
        requestId: request.requestId,
        sessionId: request.sessionId,

        status: "COMPLETED",
        intent,

        message: backendResult.reply.trim(),

        clarification: Object.freeze({
          required: false,
          reason: null,
        }),

        contextMessages:
          request.context.history.length,

        backendUsed: true,
        backendStatus: backendResult.status,

        actionExecuted: false,
      });

    } catch (error) {
      if (error instanceof ReasoningEngineError) {
        throw error;
      }

      if (error instanceof BackendClientError) {
        throw new ReasoningEngineError(
          "AI backend reasoning request failed.",
          "BACKEND_REASONING_FAILED",
          {
            originalCode: error.code,
            details: error.details,
          },
          error.retryable
        );
      }

      throw new ReasoningEngineError(
        "Unexpected reasoning failure.",
        "REASONING_FAILED",
        {
          cause: error?.message ?? "Unknown error",
        }
      );
    }
  }
}


export function createReasoningEngine(options = {}) {
  return new ReasoningEngine(options);
}


export const reasoningEngine =
  createReasoningEngine();
