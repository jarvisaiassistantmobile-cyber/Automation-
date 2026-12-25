/**
 * JARVIS AI BRAIN
 * FILE 08: CENTRAL BRAIN ORCHESTRATOR
 *
 * CENTRAL CONNECTION:
 * 01 - Brain Contracts
 * 02 - Brain Configuration
 * 03 - Conversation Memory
 * 04 - Context Builder
 * 05 - Intent Classifier (through Reasoning Engine)
 * 06 - Backend Client (through Reasoning Engine)
 * 07 - Reasoning Engine
 *
 * RESPONSIBILITIES:
 * 1. Validate incoming requests.
 * 2. Coordinate all Brain modules.
 * 3. Build conversation context.
 * 4. Coordinate intent analysis and reasoning.
 * 5. Handle clarification.
 * 6. Store conversation history.
 * 7. Return standardized responses.
 * 8. Handle failures safely.
 *
 * SECURITY:
 * This module does not directly execute device actions.
 * Device execution requires a separate permission system.
 */

import {
  brainConfig,
} from "./brain-config.mjs";

import {
  createBrainResponse,
  createBrainError,
  ERROR_CODES,
  SUPPORTED_LANGUAGES,
  INPUT_SOURCES,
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


/* -----------------------------------------
   INPUT NORMALIZATION
----------------------------------------- */

function validateInput(input, config) {
  if (!isPlainObject(input)) {
    throw new BrainOrchestratorError(
      "A valid Brain input object is required.",
      ERROR_CODES.INVALID_REQUEST
    );
  }

  if (!isNonEmptyString(input.message)) {
    throw new BrainOrchestratorError(
      "User message cannot be empty.",
      ERROR_CODES.EMPTY_MESSAGE
    );
  }

  const message = input.message.trim();

  if (
    message.length >
    config.limits.maxMessageLength
  ) {
    throw new BrainOrchestratorError(
      "User message exceeds the configured limit.",
      "MESSAGE_TOO_LONG",
      {
        maximum: config.limits.maxMessageLength,
        actual: message.length,
      }
    );
  }

  const language =
    input.language ??
    config.language.default;

  if (!SUPPORTED_LANGUAGES.includes(language)) {
    throw new BrainOrchestratorError(
      "Unsupported request language.",
      ERROR_CODES.INVALID_LANGUAGE,
      { language }
    );
  }

  const source = input.source ?? "TEXT";

  if (!INPUT_SOURCES.includes(source)) {
    throw new BrainOrchestratorError(
      "Unsupported input source.",
      "INVALID_INPUT_SOURCE",
      { source }
    );
  }

  const sessionId = input.sessionId ?? null;

  if (
    sessionId !== null &&
    (
      !isNonEmptyString(sessionId) ||
      sessionId.length > 200
    )
  ) {
    throw new BrainOrchestratorError(
      "Invalid session identifier.",
      "INVALID_SESSION_ID"
    );
  }

  return Object.freeze({
    message,
    language,
    source,
    sessionId,
  });
}


/* -----------------------------------------
   CONTEXT REQUEST VALIDATION
----------------------------------------- */

function validateContextRequest(request) {
  if (!isPlainObject(request)) {
    throw new BrainOrchestratorError(
      "Context Builder returned an invalid request.",
      "INVALID_CONTEXT_REQUEST"
    );
  }

  if (
    !isNonEmptyString(request.requestId) ||
    !isNonEmptyString(request.sessionId) ||
    !isNonEmptyString(request.originalMessage) ||
    !isPlainObject(request.context) ||
    !Array.isArray(request.context.history)
  ) {
    throw new BrainOrchestratorError(
      "Context Builder returned incomplete request data.",
      "INCOMPLETE_CONTEXT_REQUEST"
    );
  }

  return request;
}


/* -----------------------------------------
   ERROR NORMALIZATION
----------------------------------------- */

function normalizeReasoningError(error) {
  if (
    error instanceof ContextBuilderError ||
    error instanceof ReasoningEngineError ||
    error instanceof BrainOrchestratorError
  ) {
    return {
      code: error.code,
      retryable: Boolean(error.retryable),
      details: error.details ?? {},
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


/* -----------------------------------------
   CENTRAL BRAIN ORCHESTRATOR
----------------------------------------- */

export class BrainOrchestrator {
  constructor(options = {}) {
    this.config =
      options.config ?? brainConfig;

    this.context =
      options.contextBuilder ?? contextBuilder;

    this.reasoner =
      options.reasoningEngine ?? reasoningEngine;


    /* CONFIG VALIDATION */

    if (
      !this.config ||
      !this.config.features ||
      !this.config.limits ||
      !this.config.language ||
      typeof this.config.features.reasoning !== "boolean" ||
      !Number.isSafeInteger(
        this.config.limits.maxMessageLength
      ) ||
      this.config.limits.maxMessageLength < 1
    ) {
      throw new BrainOrchestratorError(
        "Valid Brain configuration is required.",
        "INVALID_CONFIG"
      );
    }


    /* CONTEXT BUILDER VALIDATION */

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


    /* REASONING ENGINE VALIDATION */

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


  /* ---------------------------------------
     MAIN MESSAGE PROCESSING PIPELINE
  --------------------------------------- */

  async process(input, options = {}) {
    let request = null;

    try {

      /* STEP 1: CHECK BRAIN STATUS */

      if (!this.config.features.reasoning) {
        throw new BrainOrchestratorError(
          "AI Brain reasoning is disabled.",
          "FEATURE_DISABLED"
        );
      }


      /* STEP 2: VALIDATE USER INPUT */

      const normalized = validateInput(
        input,
        this.config
      );


      /* STEP 3: BUILD CONVERSATION CONTEXT */

      request = this.context.build({
        message: normalized.message,
        language: normalized.language,
        source: normalized.source,
        sessionId: normalized.sessionId,
      });


      /* STEP 4: VALIDATE CONTEXT REQUEST */

      validateContextRequest(request);


      /* STEP 5: CONNECT TO REASONING ENGINE */

      const reasoningResult =
        await this.reasoner.reason(
          request,
          options.backendOptions ?? {}
        );


      /* STEP 6: VALIDATE REASONING RESULT */

      if (
        !isPlainObject(reasoningResult) ||
        !isNonEmptyString(reasoningResult.message)
      ) {
        throw new BrainOrchestratorError(
          "Reasoning Engine returned an invalid result.",
          ERROR_CODES.INVALID_RESPONSE
        );
      }

      if (
        ![
          "COMPLETED",
          "NEEDS_CLARIFICATION",
        ].includes(reasoningResult.status)
      ) {
        throw new BrainOrchestratorError(
          "Reasoning Engine returned an unsupported status.",
          "INVALID_REASONING_STATUS"
        );
      }


      /* STEP 7: STORE ASSISTANT RESPONSE */

      this.context.recordAssistantResponse(
        request.sessionId,
        reasoningResult.message
      );


      /* STEP 8: DETERMINE FINAL STATUS */

      const status =
        reasoningResult.status === "NEEDS_CLARIFICATION"
          ? "NEEDS_CLARIFICATION"
          : "COMPLETED";


      /* STEP 9: CREATE STANDARD RESPONSE */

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

          contextMessages:
            request.context.history.length,

          backendUsed:
            Boolean(reasoningResult.backendUsed),

          backendStatus:
            reasoningResult.backendStatus ?? null,

          actionExecuted: false,

          orchestrator: "BRAIN_ORCHESTRATOR",

          orchestratorVersion: "1.1.0",

          contractVersion: "1.0.0",
        },
      });

    } catch (error) {

      /* STEP 10: SAFE ERROR HANDLING */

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


  /* ---------------------------------------
     CONVERSATION HISTORY ACCESS
  --------------------------------------- */

  getConversationHistory(sessionId, options = {}) {
    if (
      !this.context ||
      typeof this.context.getConversationHistory !== "function"
    ) {
      throw new BrainOrchestratorError(
        "Conversation history access is unavailable.",
        "HISTORY_ACCESS_UNAVAILABLE"
      );
    }

    return this.context.getConversationHistory(
      sessionId,
      options
    );
  }


  /* ---------------------------------------
     CONVERSATION CLEAR
  --------------------------------------- */

  clearConversation(sessionId) {
    if (
      !this.context ||
      typeof this.context.clearConversation !== "function"
    ) {
      throw new BrainOrchestratorError(
        "Conversation clearing is unavailable.",
        "CONVERSATION_CLEAR_UNAVAILABLE"
      );
    }

    return this.context.clearConversation(
      sessionId
    );
  }
}


/* -----------------------------------------
   FACTORY
----------------------------------------- */

export function createBrainOrchestrator(options = {}) {
  return new BrainOrchestrator(options);
}


/* -----------------------------------------
   DEFAULT CENTRAL BRAIN INSTANCE
----------------------------------------- */

export const brainOrchestrator =
  createBrainOrchestrator();


/* -----------------------------------------
   PUBLIC PROCESSING FUNCTION
----------------------------------------- */

export async function processBrainRequest(
  input,
  options = {}
) {
  return brainOrchestrator.process(
    input,
    options
  );
}
