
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
    supported: Object.freeze([
      "TELUGU",
      "ENGLISH",
      "MIXED_TE_EN",
      "UNKNOWN",
    ]),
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
  if (
    value === null ||
    typeof value !== "object"
  ) {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return (
    prototype === Object.prototype ||
    prototype === null
  );
}

function validatePositiveInteger(
  value,
  field,
  minimum = 1
) {
  if (
    !Number.isSafeInteger(value) ||
    value < minimum
  ) {
    throw new BrainConfigError(
      `${field} must be an integer >= ${minimum}.`,
      { field, value }
    );
  }

  return value;
}

function validateEndpoint(value, field) {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("?") ||
    value.includes("#") ||
    value.includes("\\")
  ) {
    throw new BrainConfigError(
      `${field} must be a safe relative endpoint beginning with /.`,
      { field, value }
    );
  }

  return value;
}

function validateBackendUrl(value) {
  if (typeof value !== "string") {
    throw new BrainConfigError(
      "backend.baseUrl must be a string."
    );
  }

  let parsed;

  try {
    parsed = new URL(value);
  } catch {
    throw new BrainConfigError(
      "backend.baseUrl must be a valid URL."
    );
  }

  if (
    parsed.protocol !== "https:" ||
    parsed.username ||
    parsed.password ||
    parsed.search ||
    parsed.hash
  ) {
    throw new BrainConfigError(
      "Backend URL must use HTTPS and cannot contain credentials, query parameters, or fragments."
    );
  }

  if (
    parsed.pathname !== "/" &&
    parsed.pathname !== ""
  ) {
    throw new BrainConfigError(
      "Backend baseUrl must contain only the origin."
    );
  }

  return parsed.origin;
}

function mergeSection(defaults, overrides, section) {
  if (overrides === undefined) {
    return { ...defaults };
  }

  if (!isPlainObject(overrides)) {
    throw new BrainConfigError(
      `${section} must be a plain object.`
    );
  }

  const allowedKeys = Object.keys(defaults);

  for (const key of Object.keys(overrides)) {
    if (!allowedKeys.includes(key)) {
      throw new BrainConfigError(
        `Unknown ${section} option: ${key}`,
        { section, key }
      );
    }
  }

  return {
    ...defaults,
    ...overrides,
  };
}

function freezeLanguage(language) {
  if (!isPlainObject(language)) {
    throw new BrainConfigError(
      "language must be a plain object."
    );
  }

  if (
    !Array.isArray(language.supported) ||
    language.supported.length === 0
  ) {
    throw new BrainConfigError(
      "language.supported must be a non-empty array."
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

  if (!SUPPORTED_LANGUAGES.includes(language.default)) {
    throw new BrainConfigError(
      `Unsupported default language: ${language.default}`
    );
  }

  if (!supported.includes(language.default)) {
    throw new BrainConfigError(
      "Default language must be included in supported languages."
    );
  }

  return Object.freeze({
    default: language.default,
    supported: Object.freeze(supported),
  });
}

function freezeFeatures(features) {
  if (!isPlainObject(features)) {
    throw new BrainConfigError(
      "features must be a plain object."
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
      "Configuration overrides must be a plain object."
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
        `Unknown configuration section: ${key}`,
        { key }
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

  const config = {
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

      requestTimeoutMs: validatePositiveInteger(
        backend.requestTimeoutMs,
        "backend.requestTimeoutMs"
      ),
    }),

    limits: Object.freeze({
      maxMessageLength: validatePositiveInteger(
        limits.maxMessageLength,
        "limits.maxMessageLength"
      ),

      maxHistoryMessages: validatePositiveInteger(
        limits.maxHistoryMessages,
        "limits.maxHistoryMessages"
      ),

      maxHistoryMessageLength: validatePositiveInteger(
        limits.maxHistoryMessageLength,
        "limits.maxHistoryMessageLength"
      ),
    }),

    retry: Object.freeze({
      maxAttempts: validatePositiveInteger(
        retry.maxAttempts,
        "retry.maxAttempts"
      ),

      initialDelayMs: validatePositiveInteger(
        retry.initialDelayMs,
        "retry.initialDelayMs",
        0
      ),

      maxDelayMs: validatePositiveInteger(
        retry.maxDelayMs,
        "retry.maxDelayMs",
        0
      ),
    }),

    language: freezeLanguage(language),

    features: freezeFeatures(features),
  };

  if (
    config.retry.maxDelayMs <
    config.retry.initialDelayMs
  ) {
    throw new BrainConfigError(
      "retry.maxDelayMs cannot be less than retry.initialDelayMs."
    );
  }

  return Object.freeze(config);
}

export function getBrainEndpoint(
  config,
  endpoint = "chat"
) {
  if (!config || !config.backend) {
    throw new BrainConfigError(
      "A valid Brain configuration is required."
    );
  }

  const paths = {
    chat: config.backend.chatEndpoint,
    health: config.backend.healthEndpoint,
  };

  const path = paths[endpoint];

  if (!path) {
    throw new BrainConfigError(
      `Unknown Brain endpoint: ${endpoint}`
    );
  }

  return `${config.backend.baseUrl}${path}`;
}

export function getPublicBrainConfig(config) {
  if (!config || !config.backend) {
    throw new BrainConfigError(
      "A valid Brain configuration is required."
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
