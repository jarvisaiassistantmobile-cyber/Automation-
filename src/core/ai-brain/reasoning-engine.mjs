
/**
 * JARVIS AI BRAIN
 * FILE 07: REASONING ENGINE
 *
 * Connects:
 * File 01 - Brain Contracts
 * File 02 - Brain Configuration
 * File 05 - Intent Classifier
 * File 06 - Backend Client
 *
 * Responsibilities:
 * 1. Analyze the user's request.
 * 2. Identify preliminary intent.
 * 3. Detect requests requiring clarification.
 * 4. Obtain a natural-language response from the backend.
 * 5. Return a structured reasoning result.
 *
 * IMPORTANT:
 * This module does not execute device actions,
 * approve permissions, or run automations.
 */

import {
  brainConfig,
} from "./brain-config.mjs";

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

function normalizeRequest(input) {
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

  return Object.freeze({
    requestId: input.requestId ?? null,
    sessionId: input.sessionId ?? null,
    originalMessage: message.trim(),
    language: input.language ?? "UNKNOWN",
    source: input.source ?? "TEXT",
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
      typeof this.config.features.reasoning !== "boolean"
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

    const request = normalizeRequest(input);

    let intent;

    try {
      intent = this.classifier.classify({
        originalMessage: request.originalMessage,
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
      const backendResult =
        await this.backend.sendMessage(
          {
            originalMessage:
              request.originalMessage,
          },
          options
        );

      return Object.freeze({
        requestId: request.requestId,
        sessionId: request.sessionId,
        status: "COMPLETED",
        intent,
        message: backendResult.reply,
        clarification: Object.freeze({
          required: false,
          reason: null,
        }),
        backendUsed: true,
        backendStatus: backendResult.status,
        actionExecuted: false,
      });

    } catch (error) {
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
