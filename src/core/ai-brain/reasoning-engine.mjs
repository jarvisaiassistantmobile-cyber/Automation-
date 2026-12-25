
/**
 * JARVIS AI BRAIN
 * FILE 07: REASONING ENGINE + UNCERTAINTY ANALYZER
 *
 * CONNECTS:
 * 01 - Brain Contracts
 * 02 - Brain Configuration
 * 03 - Conversation Memory (through Context)
 * 04 - Context Builder
 * 05 - Intent Classifier
 * 06 - Backend Client
 * 07 - Uncertainty Analysis
 * 08 - Brain Orchestrator
 * 09 - Assumption Detector
 * 10 - Strategy Recommender
 *
 * RESPONSIBILITIES:
 * 1. Validate reasoning requests.
 * 2. Preserve conversation context.
 * 3. Identify user intent.
 * 4. Detect missing information and uncertainty.
 * 5. Recommend a safe processing strategy.
 * 6. Ask clarification questions when necessary.
 * 7. Send complete requests to the backend.
 * 8. Validate AI responses.
 * 9. Return standardized reasoning results.
 *
 * SECURITY:
 * This module never executes device actions.
 * Uncertain requests must not be executed.
 */

import {
  brainConfig,
} from "./brain-config.mjs";

import {
  SUPPORTED_LANGUAGES,
  INPUT_SOURCES,
  MEMORY_ROLES,
  INTENT_TYPES,
} from "./brain-contracts.mjs";

import {
  intentClassifier,
  IntentClassifierError,
} from "./intent-classifier.mjs";

import {
  backendClient,
  BackendClientError,
} from "./backend-client.mjs";

import {
  assumptionDetector,
  AssumptionDetectorError,
} from "./assumption-detector.mjs";

import {
  strategyRecommender,
  StrategyRecommenderError,
} from "./strategy-recommender.mjs";


/* -----------------------------------------
   ERROR CLASS
----------------------------------------- */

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
   CONFIGURATION VALIDATION
----------------------------------------- */

function validateConfig(config) {
  if (
    !config ||
    !config.features ||
    !config.limits ||
    !config.language ||
    typeof config.features.reasoning !== "boolean" ||
    !Number.isSafeInteger(
      config.limits.maxMessageLength
    ) ||
    config.limits.maxMessageLength < 1 ||
    !Number.isSafeInteger(
      config.limits.maxHistoryMessages
    ) ||
    config.limits.maxHistoryMessages < 1 ||
    !Number.isSafeInteger(
      config.limits.maxHistoryMessageLength
    ) ||
    config.limits.maxHistoryMessageLength < 1 ||
    !Array.isArray(config.language.supported)
  ) {
    throw new ReasoningEngineError(
      "Valid Brain configuration is required.",
      "INVALID_CONFIG"
    );
  }

  if (
    !SUPPORTED_LANGUAGES.includes(
      config.language.default
    ) ||
    !config.language.supported.includes(
      config.language.default
    )
  ) {
    throw new ReasoningEngineError(
      "Invalid default Brain language.",
      "INVALID_DEFAULT_LANGUAGE"
    );
  }
}


/* -----------------------------------------
   CONTEXT NORMALIZATION
----------------------------------------- */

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
      "HISTORY_TOO_LONG",
      {
        maximum: config.limits.maxHistoryMessages,
        actual: history.length,
      }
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


/* -----------------------------------------
   REQUEST NORMALIZATION
----------------------------------------- */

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

  const originalMessage = message
    .normalize("NFC")
    .trim();

  if (
    originalMessage.length >
    config.limits.maxMessageLength
  ) {
    throw new ReasoningEngineError(
      "User message exceeds the configured limit.",
      "MESSAGE_TOO_LONG",
      {
        maximum: config.limits.maxMessageLength,
        actual: originalMessage.length,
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
    throw new ReasoningEngineError(
      "Unsupported request language.",
      "INVALID_LANGUAGE",
      { language }
    );
  }

  const source =
    input.source ?? "TEXT";

  if (!INPUT_SOURCES.includes(source)) {
    throw new ReasoningEngineError(
      "Unsupported request source.",
      "INVALID_SOURCE",
      { source }
    );
  }

  const sessionId =
    input.sessionId ?? null;

  if (
    sessionId !== null &&
    (
      !isNonEmptyString(sessionId) ||
      sessionId.trim().length > 200
    )
  ) {
    throw new ReasoningEngineError(
      "Invalid session identifier.",
      "INVALID_SESSION_ID"
    );
  }

  const requestId =
    input.requestId ?? null;

  if (
    requestId !== null &&
    (
      !isNonEmptyString(requestId) ||
      requestId.trim().length > 200
    )
  ) {
    throw new ReasoningEngineError(
      "Invalid request identifier.",
      "INVALID_REQUEST_ID"
    );
  }

  const context = normalizeContext(
    input.context,
    config
  );

  return Object.freeze({
    requestId,
    sessionId,
    originalMessage,
    language,
    source,
    context,
  });
}


/* -----------------------------------------
   INTENT VALIDATION
----------------------------------------- */

function validateIntent(intent) {
  if (
    !isPlainObject(intent) ||
    !INTENT_TYPES.includes(intent.type) ||
    !isNonEmptyString(intent.goal) ||
    typeof intent.clarificationRequired !== "boolean"
  ) {
    throw new ReasoningEngineError(
      "Intent Classifier returned an invalid result.",
      "INVALID_INTENT_RESULT"
    );
  }

  return intent;
}


/* -----------------------------------------
   UNCERTAINTY ANALYZER
----------------------------------------- */

/**
 * This is a deterministic heuristic assessment.
 * It is not a calibrated AI probability.
 */

function analyzeUncertainty(
  request,
  intent,
  assumptionResult
) {
  const reasons = [];

  const questions = [];

  const assumptions =
    assumptionResult.assumptions ?? [];

  if (intent.type === "UNKNOWN") {
    reasons.push(
      "The user's primary intent is not confidently identified."
    );
  }

  if (
    Array.isArray(intent.uncertainty) &&
    intent.uncertainty.length > 0
  ) {
    reasons.push(
      ...intent.uncertainty
    );
  }

  if (assumptions.length > 0) {
    reasons.push(
      "The request may be missing required information."
    );
  }

  for (const item of assumptions) {
    if (
      isPlainObject(item) &&
      isNonEmptyString(item.question)
    ) {
      questions.push(item.question);
    }
  }

  const clarificationRequired =
    intent.clarificationRequired === true ||
    assumptionResult.clarificationRequired === true;

  let confidenceBand = "HIGH";

  if (intent.type === "UNKNOWN") {
    confidenceBand = "LOW";
  } else if (
    clarificationRequired ||
    reasons.length > 0
  ) {
    confidenceBand = "LOW";
  }

  return Object.freeze({
    analyzed: true,

    method: "DETERMINISTIC_HEURISTIC",

    confidenceBand,

    clarificationRequired,

    reasons: Object.freeze([
      ...new Set(reasons),
    ]),

    questions: Object.freeze([
      ...new Set(questions),
    ]),

    assumptions: Object.freeze([
      ...assumptions,
    ]),

    sessionId: request.sessionId,

    requestId: request.requestId,
  });
}


/* -----------------------------------------
   STRATEGY SELECTION
----------------------------------------- */

function selectStrategy(
  intent,
  uncertainty,
  assumptions,
  recommender
) {
  try {
    return recommender.recommend({
      intent,

      assumptions,

      uncertainty: [
        ...uncertainty.reasons,
      ],
    });

  } catch (error) {
    if (
      error instanceof StrategyRecommenderError
    ) {
      throw new ReasoningEngineError(
        error.message,
        "STRATEGY_SELECTION_FAILED",
        {
          originalCode: error.code,
        }
      );
    }

    throw error;
  }
}


/* -----------------------------------------
   CLARIFICATION RESPONSE
----------------------------------------- */

function createClarificationResult(
  request,
  intent,
  uncertainty,
  strategy
) {
  const messages = {
    TELUGU:
      "మీ అభ్యర్థనను సరిగ్గా అర్థం చేసుకోవడానికి మరికొన్ని వివరాలు కావాలి.",

    ENGLISH:
      "I need a little more information to understand your request correctly.",

    MIXED_TE_EN:
      "మీ request సరిగ్గా understand చేసుకోవడానికి మరికొన్ని details కావాలి.",

    UNKNOWN:
      "మీ అభ్యర్థనను మరింత స్పష్టంగా వివరించగలరా?",
  };

  const questions =
    uncertainty.questions.length > 0
      ? uncertainty.questions
      : [
          request.language === "TELUGU"
            ? "మీరు కోరుకున్న పనిని కొంచెం స్పష్టంగా వివరించగలరా?"
            : "Could you clarify exactly what you want me to do?",
        ];

  return Object.freeze({
    requestId: request.requestId,

    sessionId: request.sessionId,

    status: "NEEDS_CLARIFICATION",

    intent,

    message: [
      messages[request.language] ?? messages.UNKNOWN,
      ...questions,
    ].join("\n"),

    clarification: Object.freeze({
      required: true,
      reason: "UNCERTAINTY_DETECTED",
      questions: Object.freeze([...questions]),
      uncertaintyLevel: uncertainty.confidenceBand,
    }),

    uncertainty,

    strategy,

    contextMessages:
      request.context.history.length,

    backendUsed: false,

    backendStatus: null,

    actionExecuted: false,
  });
}


/* -----------------------------------------
   REASONING ENGINE
----------------------------------------- */

export class ReasoningEngine {
  constructor(options = {}) {
    this.config =
      options.config ?? brainConfig;

    this.classifier =
      options.classifier ?? intentClassifier;

    this.backend =
      options.backendClient ?? backendClient;

    this.assumptions =
      options.assumptionDetector ?? assumptionDetector;

    this.recommender =
      options.strategyRecommender ?? strategyRecommender;

    validateConfig(this.config);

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

    if (
      !this.assumptions ||
      typeof this.assumptions.analyze !== "function"
    ) {
      throw new ReasoningEngineError(
        "Valid Assumption Detector is required.",
        "INVALID_ASSUMPTION_DETECTOR"
      );
    }

    if (
      !this.recommender ||
      typeof this.recommender.recommend !== "function"
    ) {
      throw new ReasoningEngineError(
        "Valid Strategy Recommender is required.",
        "INVALID_STRATEGY_RECOMMENDER"
      );
    }
  }


  /* ---------------------------------------
     ANALYZE USER REQUEST
  --------------------------------------- */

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
        originalMessage:
          request.originalMessage,

        language:
          request.language,

        source:
          request.source,

        sessionId:
          request.sessionId,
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

    const validatedIntent = validateIntent(intent);

    let assumptionResult;

    try {
      assumptionResult = this.assumptions.analyze({
        message: request.originalMessage,
        language: request.language,
      });

    } catch (error) {
      if (error instanceof AssumptionDetectorError) {
        throw new ReasoningEngineError(
          error.message,
          "ASSUMPTION_ANALYSIS_FAILED",
          {
            originalCode: error.code,
          }
        );
      }

      throw error;
    }

    if (
      !isPlainObject(assumptionResult) ||
      !Array.isArray(assumptionResult.assumptions) ||
      typeof assumptionResult.clarificationRequired !== "boolean"
    ) {
      throw new ReasoningEngineError(
        "Assumption Detector returned an invalid result.",
        "INVALID_ASSUMPTION_RESULT"
      );
    }

    const uncertainty = analyzeUncertainty(
      request,
      validatedIntent,
      assumptionResult
    );

    const strategy = selectStrategy(
      validatedIntent,
      uncertainty,
      assumptionResult.assumptions,
      this.recommender
    );

    const clarificationRequired =
      uncertainty.clarificationRequired ||
      strategy.clarificationRequired === true;

    return Object.freeze({
      request,

      intent: validatedIntent,

      assumptions: assumptionResult,

      uncertainty,

      strategy,

      clarificationRequired,
    });
  }


  /* ---------------------------------------
     MAIN REASONING PIPELINE
  --------------------------------------- */

  async reason(input, options = {}) {
    if (!isPlainObject(options)) {
      throw new ReasoningEngineError(
        "Reasoning options must be an object.",
        "INVALID_OPTIONS"
      );
    }

    const analysis = this.analyze(input);

    const {
      request,
      intent,
      uncertainty,
      strategy,
      clarificationRequired,
    } = analysis;


    /* STEP 1: STOP IF UNCERTAIN */

    if (clarificationRequired) {
      return createClarificationResult(
        request,
        intent,
        uncertainty,
        strategy
      );
    }


    /* STEP 2: BACKEND REQUEST */

    try {
      const backendResult =
        await this.backend.sendMessage(
          {
            requestId:
              request.requestId,

            sessionId:
              request.sessionId,

            originalMessage:
              request.originalMessage,

            language:
              request.language,

            source:
              request.source,

            context:
              request.context,
          },
          options
        );


      /* STEP 3: VALIDATE BACKEND RESPONSE */

      if (
        !isPlainObject(backendResult) ||
        !isNonEmptyString(backendResult.reply)
      ) {
        throw new ReasoningEngineError(
          "Backend returned an invalid reasoning response.",
          "INVALID_BACKEND_RESPONSE"
        );
      }


      /* STEP 4: STANDARD RESULT */

      return Object.freeze({
        requestId:
          request.requestId,

        sessionId:
          request.sessionId,

        status: "COMPLETED",

        intent,

        message:
          backendResult.reply.trim(),

        clarification: Object.freeze({
          required: false,
          reason: null,
          questions: Object.freeze([]),
        }),

        uncertainty,

        strategy,

        contextMessages:
          request.context.history.length,

        backendUsed: true,

        backendStatus:
          backendResult.status ?? null,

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
          cause:
            error?.message ?? "Unknown error",
        }
      );
    }
  }
}


/* -----------------------------------------
   FACTORY
----------------------------------------- */

export function createReasoningEngine(options = {}) {
  return new ReasoningEngine(options);
}


/* -----------------------------------------
   DEFAULT CENTRAL REASONING ENGINE
----------------------------------------- */

export const reasoningEngine =
  createReasoningEngine();
