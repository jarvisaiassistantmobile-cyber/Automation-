
/**
 * JARVIS AI BRAIN
 * FILE 08: CENTRAL BRAIN ORCHESTRATOR
 *
 * Connects:
 * File 01 - Brain Contracts
 * File 02 - Brain Configuration
 * File 03 - Conversation Memory
 * File 04 - Context Builder
 * File 05 - Intent Classifier (through Reasoning Engine)
 * File 06 - Backend Client (through Reasoning Engine)
 * File 07 - Reasoning Engine
 *
 * Responsibilities:
 * 1. Receive and validate user input.
 * 2. Build a contextual Brain request.
 * 3. Coordinate reasoning.
 * 4. Handle clarification responses.
 * 5. Save assistant responses to conversation memory.
 * 6. Return a standardized Brain response.
 *
 * SECURITY BOUNDARY:
 * This orchestrator does not execute device actions,
 * authorize permissions, or run automations.
 */

import {
  brainConfig,
} from "./brain-config.mjs";

import {
  createBrainResponse,
  createBrainError,
  ERROR_CODES,
} from "./brain-contracts.mjs";

import {
  contextBuilder,
  ContextBuilderError,
} from "./context-builder.mjs";

import {
  reasoningEngine,
  ReasoningEngineError,
} from "./reasoning-engine.mjs";


export class BrainOrchestratorError extends Error {
  constructor(
    message,
    code = "BRAIN_ORCHESTRATOR_ERROR",
    details = {},
    retryable = false
  ) {
    super(message);

    this.name = "BrainOrchestratorError";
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


function validateInput(input) {
  if (!isPlainObject(input)) {
    throw new BrainOrchestratorError(
      "A valid Brain input object is required.",
      ERROR_CODES.INVALID_REQUEST
    );
  }

  if (
    typeof input.message !== "string" ||
    input.message.trim().length === 0
  ) {
    throw new BrainOrchestratorError(
      "User message cannot be empty.",
      ERROR_CODES.EMPTY_MESSAGE
    );
  }

  return Object.freeze({
    message: input.message,
    language: input.language ?? brainConfig.language.default,
    source: input.source ?? "TEXT",
    sessionId: input.sessionId ?? null,
  });
}


function normalizeReasoningError(error) {
  if (
    error instanceof ContextBuilderError ||
    error instanceof ReasoningEngineError
  ) {
    return {
      code: error.code,
      retryable: Boolean(error.retryable),
      details: error.details ?? {},
    };
  }

  if (error instanceof BrainOrchestratorError) {
    return {
      code: error.code,
      retryable: error.retryable,
      details: error.details,
    };
  }

  return {
    code: ERROR_CODES.PROCESSING_FAILED,
    retryable: false,
    details: {
      cause: error?.message ?? "Unknown processing error.",
    },
  };
}


export class BrainOrchestrator {
  constructor(options = {}) {
    this.config =
      options.config ?? brainConfig;

    this.context =
      options.contextBuilder ?? contextBuilder;

    this.reasoner =
      options.reasoningEngine ?? reasoningEngine;

    if (
      !this.config ||
      !this.config.features ||
      typeof this.config.features.reasoning !== "boolean"
    ) {
      throw new BrainOrchestratorError(
        "Valid Brain configuration is required.",
        "INVALID_CONFIG"
      );
    }

    if (
      !this.context ||
      typeof this.context.build !== "function" ||
      typeof this.context.recordAssistantResponse !== "function"
    ) {
      throw new BrainOrchestratorError(
        "A valid Context Builder is required.",
        "INVALID_CONTEXT_BUILDER"
      );
    }

    if (
      !this.reasoner ||
      typeof this.reasoner.reason !== "function"
    ) {
      throw new BrainOrchestratorError(
        "A valid Reasoning Engine is required.",
        "INVALID_REASONING_ENGINE"
      );
    }
  }


  async process(input, options = {}) {
    let request = null;

    try {
      if (!this.config.features.reasoning) {
        throw new BrainOrchestratorError(
          "AI Brain reasoning is disabled.",
          "FEATURE_DISABLED"
        );
      }

      const normalized = validateInput(input);

      /*
       * STEP 1:
       * Build the validated request.
       *
       * Context Builder creates or reuses the session,
       * reads conversation history, validates the request,
       * and stores the incoming user message.
       */

      request = this.context.build({
        message: normalized.message,
        language: normalized.language,
        source: normalized.source,
        sessionId: normalized.sessionId,
      });


      /*
       * STEP 2:
       * Send the request to the Reasoning Engine.
       *
       * The Reasoning Engine uses the Intent Classifier
       * and Backend Client internally.
       */

      const reasoningResult =
        await this.reasoner.reason(
          request,
          options.backendOptions ?? {}
        );


      if (
        !reasoningResult ||
        typeof reasoningResult.message !== "string" ||
        reasoningResult.message.trim().length === 0
      ) {
        throw new BrainOrchestratorError(
          "Reasoning Engine returned an invalid result.",
          ERROR_CODES.INVALID_RESPONSE
        );
      }


      /*
       * STEP 3:
       * Store the assistant response.
       *
       * This ensures that the next request can retrieve
       * the previous conversation from Conversation Memory.
       */

      this.context.recordAssistantResponse(
        request.sessionId,
        reasoningResult.message
      );


      /*
       * STEP 4:
       * Build the standardized response.
       */

      const status =
        reasoningResult.status === "NEEDS_CLARIFICATION"
          ? "NEEDS_CLARIFICATION"
          : "COMPLETED";

      return createBrainResponse({
        requestId: request.requestId,
        status,
        message: reasoningResult.message,
        intent: reasoningResult.intent ?? null,
        clarification:
          reasoningResult.clarification ?? null,

        metadata: {
          source: request.source,
          language: request.language,
          sessionId: request.sessionId,

          backendUsed:
            Boolean(reasoningResult.backendUsed),

          backendStatus:
            reasoningResult.backendStatus ?? null,

          actionExecuted: false,

          orchestrator: "BRAIN_ORCHESTRATOR",
          orchestratorVersion: "1.0.0",
        },
      });

    } catch (error) {
      /*
       * STEP 5:
       * Return a standardized failure response.
       *
       * Internal error details are not exposed
       * as the user-facing message.
       */

      const normalizedError =
        normalizeReasoningError(error);

      return createBrainError(
        request?.requestId ?? null,
        normalizedError.code,
        "JARVIS AI Brain could not complete this request.",
        normalizedError.retryable
      );
    }
  }
}


/**
 * Factory:
 * Allows tests and other modules to inject
 * their own Context Builder and Reasoning Engine.
 */

export function createBrainOrchestrator(options = {}) {
  return new BrainOrchestrator(options);
}


/**
 * Default shared orchestrator instance.
 */

export const brainOrchestrator =
  createBrainOrchestrator();
