/**
 * JARVIS AI BRAIN
 * FILE 05: INTENT CLASSIFIER
 *
 * Connects:
 * File 01 - Brain Contracts
 * File 02 - Brain Configuration
 * File 04 - Context Builder request format
 *
 * Responsibility:
 * Identify the preliminary intent behind a user message.
 *
 * This is a deterministic first-stage classifier.
 * Advanced semantic reasoning belongs to the Reasoning Engine.
 */

import {
  INTENT_TYPES,
  validateBrainIntent,
} from "./brain-contracts.mjs";

import {
  brainConfig,
} from "./brain-config.mjs";

export class IntentClassifierError extends Error {
  constructor(
    message,
    code = "INTENT_CLASSIFIER_ERROR",
    details = {}
  ) {
    super(message);
    this.name = "IntentClassifierError";
    this.code = code;
    this.details = details;
  }
}

const PATTERNS = Object.freeze({
  troubleshooting: [
    /\b(error|bug|issue|problem|broken|failed|failure|crash|fix|debug|not working)\b/i,
    /\b(troubleshoot|repair|resolve|correct this)\b/i,
    /(సమస్య|లోపం|ఎర్రర్|పని చేయడం లేదు|పనిచేయడం లేదు|ఫెయిల్|పరిష్కరించు|సరిచేయి)/i,
  ],

  deviceControl: [
    /\b(turn on|turn off|enable|disable|switch on|switch off)\b.*\b(wifi|wi-fi|bluetooth|mobile data|airplane mode|brightness|volume|flashlight|torch)\b/i,
    /\b(open|close|launch)\b.*\b(app|application|settings|camera)\b/i,
    /\b(call|dial|send message|send sms)\b/i,
    /(వై.?ఫై|బ్లూటూత్|మొబైల్ డేటా|ఎయిర్‌ప్లేన్ మోడ్|బ్రైట్‌నెస్|వాల్యూమ్).*(ఆన్|ఆఫ్|పెంచు|తగ్గించు)/i,
    /(యాప్|అప్లికేషన్).*(ఓపెన్|తెరువు|మూసేయి)/i,
    /(కాల్ చేయి|మెసేజ్ పంపు)/i,
  ],

  automation: [
    /\b(automate|automation|automatically|schedule|every day|every morning|every night|when .* then)\b/i,
    /\b(create|set up)\b.*\b(workflow|routine|trigger)\b/i,
    /(ఆటోమేషన్|ఆటోమేటిక్|ప్రతిరోజు|రోజూ|షెడ్యూల్|స్వయంచాలకంగా)/i,
  ],

  creation: [
    /\b(create|build|make|develop|design|generate|write|implement)\b.*\b(app|application|website|software|program|code|project|system|module|script)\b/i,
    /\b(create|build|make|develop|design|generate)\b/i,
    /(తయారు చేయి|తయారుచేయి|సృష్టించు|రూపొందించు|డిజైన్ చేయి|కోడ్ రాయి|అభివృద్ధి చేయి)/i,
  ],

  multiStep: [
    /\b(step by step|end to end|complete workflow|from scratch|entire process|full process)\b/i,
    /\b(plan|organize|coordinate)\b.*\b(and|then)\b/i,
    /(మొదటి నుంచి చివరి వరకు|పూర్తి ప్రక్రియ|స్టెప్ బై స్టెప్|అన్ని పనులు కలిపి|మొత్తం ప్రాజెక్ట్)/i,
  ],

  information: [
    /\b(search for|find information|look up|latest news|current information|research)\b/i,
    /(వెతికి చెప్పు|సమాచారం సేకరించు|తాజా వార్తలు|వివరాలు తెలుసుకో)/i,
  ],

  question: [
    /^(what|why|how|when|where|who|which|can|could|would|is|are|do|does)\b/i,
    /\?$/,
    /(ఏమిటి|ఏంటి|ఎందుకు|ఎలా|ఎప్పుడు|ఎక్కడ|ఎవరు|చెప్పగలవా|వివరించు)/i,
  ],

  command: [
    /^(please\s+)?(open|close|start|stop|run|execute|check|show|explain|summarize|compare|calculate)\b/i,
    /^(చేయి|చెప్పు|చూపించు|తెరువు|మూసేయి|ప్రారంభించు|ఆపు|లెక్కించు)/i,
  ],
});

function isNonEmptyString(value) {
  return (
    typeof value === "string" &&
    value.trim().length > 0
  );
}

function matchesAny(patterns, message) {
  return patterns.some((pattern) => pattern.test(message));
}

function normalizeMessage(message) {
  return message
    .normalize("NFC")
    .trim()
    .replace(/\s+/g, " ");
}

function getClassification(message) {
  // Priority is intentional:
  // Specific operational requests must be checked first.

  if (matchesAny(PATTERNS.troubleshooting, message)) {
    return {
      type: "TROUBLESHOOTING",
      clarificationRequired: false,
      uncertainty: [],
    };
  }

  if (matchesAny(PATTERNS.deviceControl, message)) {
    return {
      type: "DEVICE_CONTROL",
      clarificationRequired: false,
      uncertainty: [],
    };
  }

  if (matchesAny(PATTERNS.automation, message)) {
    return {
      type: "AUTOMATION_REQUEST",
      clarificationRequired: false,
      uncertainty: [],
    };
  }

  if (matchesAny(PATTERNS.multiStep, message)) {
    return {
      type: "MULTI_STEP_GOAL",
      clarificationRequired: false,
      uncertainty: [],
    };
  }

  if (matchesAny(PATTERNS.creation, message)) {
    return {
      type: "CREATION_REQUEST",
      clarificationRequired: false,
      uncertainty: [],
    };
  }

  if (matchesAny(PATTERNS.information, message)) {
    return {
      type: "INFORMATION_REQUEST",
      clarificationRequired: false,
      uncertainty: [],
    };
  }

  if (matchesAny(PATTERNS.question, message)) {
    return {
      type: "QUESTION",
      clarificationRequired: false,
      uncertainty: [],
    };
  }

  if (matchesAny(PATTERNS.command, message)) {
    return {
      type: "COMMAND",
      clarificationRequired: false,
      uncertainty: [],
    };
  }

  return {
    type: "UNKNOWN",
    clarificationRequired: true,
    uncertainty: [
      "The initial rule-based classifier could not confidently identify the intent.",
    ],
  };
}

export class IntentClassifier {
  constructor(options = {}) {
    this.config = options.config ?? brainConfig;

    if (
      !this.config ||
      !this.config.features ||
      typeof this.config.features.intentClassification !== "boolean"
    ) {
      throw new IntentClassifierError(
        "Valid Brain configuration is required.",
        "INVALID_CONFIG"
      );
    }
  }

  classify(request) {
    if (
      !request ||
      typeof request !== "object" ||
      Array.isArray(request)
    ) {
      throw new IntentClassifierError(
        "A valid Brain request object is required.",
        "INVALID_REQUEST"
      );
    }

    if (!isNonEmptyString(request.originalMessage)) {
      throw new IntentClassifierError(
        "Request originalMessage is required.",
        "EMPTY_MESSAGE"
      );
    }

    if (!this.config.features.intentClassification) {
      throw new IntentClassifierError(
        "Intent classification is disabled in Brain configuration.",
        "FEATURE_DISABLED"
      );
    }

    const message = normalizeMessage(
      request.originalMessage
    );

    const preliminary = getClassification(message);

    const intent = {
      type: preliminary.type,
      goal: message,
      entities: [],
      constraints: [],
      assumptions: [],
      uncertainty: preliminary.uncertainty,
      clarificationRequired:
        preliminary.clarificationRequired,
    };

    try {
      return validateBrainIntent(intent);
    } catch (error) {
      throw new IntentClassifierError(
        "Intent validation failed.",
        "INTENT_VALIDATION_FAILED",
        {
          originalError: error.message,
          allowedIntentTypes: INTENT_TYPES,
        }
      );
    }
  }

  classifyMessage(message) {
    if (!isNonEmptyString(message)) {
      throw new IntentClassifierError(
        "Message cannot be empty.",
        "EMPTY_MESSAGE"
      );
    }

    return this.classify({
      originalMessage: message,
    });
  }
}

export function createIntentClassifier(options = {}) {
  return new IntentClassifier(options);
}

export const intentClassifier =
  createIntentClassifier();
