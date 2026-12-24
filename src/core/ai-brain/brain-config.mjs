
/**
 * JARVIS AI BRAIN
 * FILE 02: CENTRAL CONFIGURATION
 */

import {
  SUPPORTED_LANGUAGES,
} from "./brain-contracts.mjs";

export const DEFAULT_BRAIN_CONFIG = Object.freeze({
  backend: Object.freeze({
    baseUrl:
      "https://jarvis-gemini-backend.comeing127.workers.dev",
    chatEndpoint: "/chat",
    healthEndpoint: "/health",
    requestTimeoutMs: 30000,
  }),

  limits: Object.freeze({
    maxMessageLength: 12000,
    maxHistoryMessages: 30,
    maxHistoryMessageLength: 12000,
  }),

  retry: Object.freeze({
    maxAttempts: 2,
    initialDelayMs: 500,
    maxDelayMs: 2000,
  }),

  language: Object.freeze({
    default: "TELUGU",
    supported: SUPPORTED_LANGUAGES,
  }),

  features: Object.freeze({
    conversationMemory: true,
    intentClassification: true,
    reasoning: true,
    clarification: true,
    webSearch: false,
  }),
});

export class BrainConfigError extends Error {
  constructor(message, details = {}) {
    super(message);
    this.name = "BrainConfigError";
    this.code = "BRAIN_CONFIG_INVALID";
    this.details = details;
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

function mergeSection(defaults, overrides, section) {
  if (overrides === undefined) {
    return { ...defaults };
  }

  if (!isPlainObject(overrides)) {
    throw new BrainConfigError(
      `${section} must be an object.`
    );
  }

  for (const key of Object.keys(overrides)) {
    if (!Object.hasOwn(defaults, key)) {
      throw new BrainConfigError(
        `Unknown ${section} option: ${key}`
      );
    }
  }

  return {
    ...defaults,
    ...overrides,
  };
}

function positiveInteger(value, name, minimum = 1) {
  if (
    !Number.isSafeInteger(value) ||
    value < minimum
  ) {
    throw new BrainConfigError(
      `${name} must be an integer >= ${minimum}.`
    );
  }

  return value;
}

function validateBackendUrl(value) {
  let parsed;

  try {
    parsed = new URL(value);
  } catch {
    throw new BrainConfigError(
      "Invalid backend URL."
    );
  }

  if (
    parsed.protocol !== "https:" ||
    parsed.username ||
    parsed.password ||
    parsed.search ||
    parsed.hash ||
    (parsed.pathname !== "/" && parsed.pathname !== "")
  ) {
    throw new BrainConfigError(
      "Backend URL must be an HTTPS origin without credentials, path, query or fragment."
    );
  }

  return parsed.origin;
}

function validateEndpoint(value, name) {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("?") ||
    value.includes("#") ||
    value.includes("\\")
  ) {
    throw new BrainConfigError(
      `${name} must be a safe relative endpoint.`
    );
  }

  return value;
}

function validateLanguage(language) {
  if (!isPlainObject(language)) {
    throw new BrainConfigError(
      "language must be an object."
    );
  }

  if (
    !Array.isArray(language.supported) ||
    language.supported.length === 0
  ) {
    throw new BrainConfigError(
      "At least one supported language is required."
    );
  }

  const supported = [...new Set(language.supported)];

  for (const item of supported) {
    if (!SUPPORTED_LANGUAGES.includes(item)) {
      throw new BrainConfigError(
        `Unsupported language: ${item}`
      );
    }
  }

  if (
    !SUPPORTED_LANGUAGES.includes(language.default) ||
    !supported.includes(language.default)
  ) {
    throw new BrainConfigError(
      "Default language must be supported."
    );
  }

  return Object.freeze({
    default: language.default,
    supported: Object.freeze(supported),
  });
}

function validateFeatures(features) {
  if (!isPlainObject(features)) {
    throw new BrainConfigError(
      "features must be an object."
    );
  }

  for (const [key, value] of Object.entries(features)) {
    if (typeof value !== "boolean") {
      throw new BrainConfigError(
        `features.${key} must be boolean.`
      );
    }
  }

  return Object.freeze({ ...features });
}

export function createBrainConfig(overrides = {}) {
  if (!isPlainObject(overrides)) {
    throw new BrainConfigError(
      "Configuration overrides must be an object."
    );
  }

  const allowedSections = [
    "backend",
    "limits",
    "retry",
    "language",
    "features",
  ];

  for (const key of Object.keys(overrides)) {
    if (!allowedSections.includes(key)) {
      throw new BrainConfigError(
        `Unknown configuration section: ${key}`
      );
    }
  }

  const backend = mergeSection(
    DEFAULT_BRAIN_CONFIG.backend,
    overrides.backend,
    "backend"
  );

  const limits = mergeSection(
    DEFAULT_BRAIN_CONFIG.limits,
    overrides.limits,
    "limits"
  );

  const retry = mergeSection(
    DEFAULT_BRAIN_CONFIG.retry,
    overrides.retry,
    "retry"
  );

  const language = mergeSection(
    DEFAULT_BRAIN_CONFIG.language,
    overrides.language,
    "language"
  );

  const features = mergeSection(
    DEFAULT_BRAIN_CONFIG.features,
    overrides.features,
    "features"
  );

  const result = {
    backend: Object.freeze({
      baseUrl: validateBackendUrl(backend.baseUrl),
      chatEndpoint: validateEndpoint(
        backend.chatEndpoint,
        "backend.chatEndpoint"
      ),
      healthEndpoint: validateEndpoint(
        backend.healthEndpoint,
        "backend.healthEndpoint"
      ),
      requestTimeoutMs: positiveInteger(
        backend.requestTimeoutMs,
        "backend.requestTimeoutMs"
      ),
    }),

    limits: Object.freeze({
      maxMessageLength: positiveInteger(
        limits.maxMessageLength,
        "limits.maxMessageLength"
      ),
      maxHistoryMessages: positiveInteger(
        limits.maxHistoryMessages,
        "limits.maxHistoryMessages"
      ),
      maxHistoryMessageLength: positiveInteger(
        limits.maxHistoryMessageLength,
        "limits.maxHistoryMessageLength"
      ),
    }),

    retry: Object.freeze({
      maxAttempts: positiveInteger(
        retry.maxAttempts,
        "retry.maxAttempts"
      ),
      initialDelayMs: positiveInteger(
        retry.initialDelayMs,
        "retry.initialDelayMs",
        0
      ),
      maxDelayMs: positiveInteger(
        retry.maxDelayMs,
        "retry.maxDelayMs",
        0
      ),
    }),

    language: validateLanguage(language),
    features: validateFeatures(features),
  };

  if (
    result.retry.maxDelayMs <
    result.retry.initialDelayMs
  ) {
    throw new BrainConfigError(
      "maxDelayMs cannot be less than initialDelayMs."
    );
  }

  return Object.freeze(result);
}

export function getBrainEndpoint(
  config,
  endpoint = "chat"
) {
  if (!config || !config.backend) {
    throw new BrainConfigError(
      "Valid Brain configuration is required."
    );
  }

  const paths = {
    chat: config.backend.chatEndpoint,
    health: config.backend.healthEndpoint,
  };

  if (!Object.hasOwn(paths, endpoint)) {
    throw new BrainConfigError(
      `Unknown endpoint: ${endpoint}`
    );
  }

  return `${config.backend.baseUrl}${paths[endpoint]}`;
}

export function getPublicBrainConfig(config) {
  if (!config || !config.backend) {
    throw new BrainConfigError(
      "Valid Brain configuration is required."
    );
  }

  return Object.freeze({
    limits: config.limits,
    language: config.language,
    features: config.features,
    retry: config.retry,
  });
}

export const brainConfig = createBrainConfig();
