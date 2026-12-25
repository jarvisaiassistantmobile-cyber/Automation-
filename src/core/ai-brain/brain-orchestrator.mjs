
/**
 * JARVIS AI BRAIN
 * FILE 08: CENTRAL BRAIN ORCHESTRATOR
 *
 * CENTRAL INTEGRATION:
 * 01 - Brain Contracts + Structured Intent
 * 02 - Brain Configuration
 * 03 - Conversation Memory
 * 04 - Context Builder
 * 05 - Intent Analyzer
 * 06 - Backend Client
 * 07 - Uncertainty Analyzer / Reasoning Engine
 * 08 - Central Brain Orchestrator
 * 09 - Assumption Detector
 * 10 - Strategy Recommender
 *
 * RESPONSIBILITIES:
 * 1. Validate incoming user requests.
 * 2. Build conversation context.
 * 3. Coordinate the Reasoning Engine.
 * 4. Integrate intent, assumptions and uncertainty.
 * 5. Attach structured intent to the final response.
 * 6. Include the recommended strategy and execution plan.
 * 7. Store assistant responses in conversation memory.
 * 8. Return standardized Brain responses.
 * 9. Handle failures safely.
 *
 * SECURITY:
 * This module does not execute Android device actions.
 * It does not bypass permission or approval checks.
 * Device execution belongs to a separate authorized layer.
 */

import {
  brainConfig,
} from "./brain-config.mjs";

import {
  BRAIN_CONTRACT_VERSION,
  createBrainResponse,
  createBrainError,
  createStructuredIntent,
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


/* -----------------------------------------
   ERROR CLASS
----------------------------------------- */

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

  if (
    !SUPPORTED_LANGUAGES.includes(language) ||
    !config.language.supported.includes(language)
  ) {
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
   ASSUMPTION NORMALIZATION
----------------------------------------- */

function getAssumptionItems(uncertainty) {
  if (
    !isPlainObject(uncertainty) ||
    !Array.isArray(uncertainty.assumptions)
  ) {
    return [];
  }

  return uncertainty.assumptions.filter(
    (item) => isPlainObject(item)
  );
}


/* -----------------------------------------
   STRUCTURED INTENT INTEGRATION
----------------------------------------- */

/**
 * Converts the Reasoning Engine result into
 * the shared Structured Intent contract.
 *
 * Important:
 * - It does not invent confirmed facts.
 * - Unconfirmed assumptions remain unconfirmed.
 * - Missing information is preserved.
 * - Risk and confidence come from analysis results.
 */

function buildStructuredIntent(reasoningResult) {
  const intent = reasoningResult.intent;

  if (!isPlainObject(intent)) {
    return null;
  }

  const uncertainty =
    isPlainObject(reasoningResult.uncertainty)
      ? reasoningResult.uncertainty
      : {};

  const strategy =
    isPlainObject(reasoningResult.strategy)
      ? reasoningResult.strategy
      : {};

  const existing =
    isPlainObject(intent.structured)
      ? intent.structured
      : {};

  const assumptionItems =
    getAssumptionItems(uncertainty);

  const missingInformation =
    Array.isArray(existing.missingInformation)
      ? existing.missingInformation
      : assumptionItems.map((item, index) => ({
          field:
            item.id ??
            item.field ??
            `missing_information_${index + 1}`,

          reason:
            item.description ??
            "Required information may be missing.",

          question:
            item.question ??
            "",

          required:
            item.requiresConfirmation !== false,
        }));

  const confidenceBand =
    existing.confidence?.band ??
    uncertainty.confidenceBand ??
    "UNASSESSED";

  const allowedConfidenceBands = [
    "LOW",
    "MEDIUM",
    "HIGH",
    "UNASSESSED",
  ];

  const safeConfidenceBand =
    allowedConfidenceBands.includes(confidenceBand)
      ? confidenceBand
      : "UNASSESSED";

  const riskLevel =
    existing.riskLevel ??
    strategy.risk ??
    "LOW";

  const allowedRiskLevels = [
    "LOW",
    "MEDIUM",
    "HIGH",
    "CRITICAL",
  ];

  const safeRiskLevel =
    allowedRiskLevels.includes(riskLevel)
      ? riskLevel
      : "LOW";

  const entities =
    Array.isArray(existing.entities)
      ? existing.entities
      : (Array.isArray(intent.entities)
          ? intent.entities
              .filter(isNonEmptyString)
              .map((value, index) => ({
                name: `entity_${index + 1}`,
                type: "UNCLASSIFIED",
                value,
                confirmed: false,
                source: "INTENT_CLASSIFIER",
              }))
          : []);

  const slots =
    isPlainObject(existing.slots)
      ? existing.slots
      : {
          intentType: intent.type,
        };

  const constraints =
    Array.isArray(existing.constraints)
      ? existing.constraints
      : (
          Array.isArray(intent.constraints)
            ? intent.constraints
            : []
        );

  const rationale =
    Array.isArray(existing.confidence?.rationale)
      ? existing.confidence.rationale
      : (
          Array.isArray(uncertainty.reasons)
            ? uncertainty.reasons
            : []
        );

  return createStructuredIntent({
    entities,
    slots,
    constraints,
    missingInformation,

    confidence: {
      band: safeConfidenceBand,
      rationale,
    },

    riskLevel: safeRiskLevel,
  });
}


/* -----------------------------------------
   REASONING RESULT VALIDATION
----------------------------------------- */

function validateReasoningResult(result) {
  if (
    !isPlainObject(result) ||
    !isNonEmptyString(result.message)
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
    ].includes(result.status)
  ) {
    throw new BrainOrchestratorError(
      "Reasoning Engine returned an unsupported status.",
      "INVALID_REASONING_STATUS"
    );
  }

  if (
    result.intent !== undefined &&
    result.intent !== null &&
    !isPlainObject(result.intent)
  ) {
    throw new BrainOrchestratorError(
      "Reasoning Engine returned an invalid intent.",
      "INVALID_REASONING_INTENT"
    );
  }

  return result;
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
      cause:
        error?.message ??
        "Unknown processing error.",
    },
  };
}


/* -----------------------------------------
   CENTRAL BRAIN ORCHESTRATOR
----------------------------------------- */

export class BrainOrchestrator {
  constructor(options = {}) {
    if (!isPlainObject(options)) {
      throw new BrainOrchestratorError(
        "Orchestrator options must be an object.",
        "INVALID_OPTIONS"
      );
    }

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
      this.config.limits.maxMessageLength < 1 ||
      !Array.isArray(this.config.language.supported)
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
      /* STEP 1: VALIDATE OPTIONS */

      if (!isPlainObject(options)) {
        throw new BrainOrchestratorError(
          "Processing options must be an object.",
          "INVALID_PROCESSING_OPTIONS"
        );
      }


      /* STEP 2: CHECK BRAIN STATUS */

      if (!this.config.features.reasoning) {
        throw new BrainOrchestratorError(
          "AI Brain reasoning is disabled.",
          "FEATURE_DISABLED"
        );
      }


      /* STEP 3: VALIDATE USER INPUT */

      const normalized = validateInput(
        input,
        this.config
      );


      /* STEP 4: BUILD CONVERSATION CONTEXT */

      request = this.context.build({
        message: normalized.message,
        language: normalized.language,
        source: normalized.source,
        sessionId: normalized.sessionId,
      });


      /* STEP 5: VALIDATE CONTEXT REQUEST */

      validateContextRequest(request);


      /* STEP 6: CONNECT TO REASONING ENGINE */

      const reasoningResult =
        await this.reasoner.reason(
          request,
          options.backendOptions ?? {}
        );


      /* STEP 7: VALIDATE REASONING RESULT */

      validateReasoningResult(reasoningResult);


      /* STEP 8: BUILD STRUCTURED INTENT */

      const structuredIntent =
        buildStructuredIntent(reasoningResult);

      const finalIntent =
        reasoningResult.intent
          ? Object.freeze({
              ...reasoningResult.intent,
              ...(structuredIntent
                ? { structured: structuredIntent }
                : {}),
            })
          : null;


      /* STEP 9: EXTRACT STRATEGY INFORMATION */

      const strategy =
        isPlainObject(reasoningResult.strategy)
          ? reasoningResult.strategy
          : null;

      const uncertainty =
        isPlainObject(reasoningResult.uncertainty)
          ? reasoningResult.uncertainty
          : null;


      /* STEP 10: DETERMINE FINAL STATUS */

      const status =
        reasoningResult.status === "NEEDS_CLARIFICATION"
          ? "NEEDS_CLARIFICATION"
          : "COMPLETED";


      /* STEP 11: CREATE STANDARD BRAIN RESPONSE */

      const response = createBrainResponse({
        requestId: request.requestId,

        status,

        message: reasoningResult.message,

        intent: finalIntent,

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

          strategy: strategy
            ? {
                name: strategy.strategy ?? null,
                description: strategy.description ?? null,
                requiredModules:
                  strategy.requiredModules ?? [],
                executionPlan:
                  strategy.executionPlan ?? [],
                risk:
                  strategy.risk ?? "LOW",
                approvalRequired:
                  strategy.approvalRequired === true,
                clarificationRequired:
                  strategy.clarificationRequired === true,
                executionAllowed: false,
              }
            : null,

          uncertainty: uncertainty
            ? {
                method:
                  uncertainty.method ?? null,
                confidenceBand:
                  uncertainty.confidenceBand ?? "UNASSESSED",
                clarificationRequired:
                  uncertainty.clarificationRequired === true,
                reasons:
                  uncertainty.reasons ?? [],
                questions:
                  uncertainty.questions ?? [],
              }
            : null,

          structuredIntentAvailable:
            Boolean(structuredIntent),

          actionExecuted: false,

          deviceExecutionAllowed: false,

          orchestrator: "CENTRAL_BRAIN_ORCHESTRATOR",

          orchestratorVersion: "2.0.0",

          contractVersion: BRAIN_CONTRACT_VERSION,
        },
      });


      /* STEP 12: STORE ASSISTANT RESPONSE */

      this.context.recordAssistantResponse(
        request.sessionId,
        reasoningResult.message
      );


      /* STEP 13: RETURN FINAL RESPONSE */

      return response;

    } catch (error) {
      /* SAFE ERROR HANDLING */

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
