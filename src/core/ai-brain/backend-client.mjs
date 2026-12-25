/**
 * JARVIS AI BRAIN
 * FILE 06: CENTRAL BACKEND CLIENT
 *
 * Connects:
 * File 01 - Brain Contracts
 * File 02 - Brain Configuration
 * File 04 - Context Builder
 * File 07 - Reasoning Engine
 *
 * Responsibilities:
 * 1. Validate Brain requests.
 * 2. Preserve request and session information.
 * 3. Send conversation history to backend.
 * 4. Communicate with the JARVIS Worker API.
 * 5. Validate backend responses.
 * 6. Handle timeout and network failures.
 * 7. Return standardized results.
 *
 * API:
 * POST /chat
 * GET  /health
 *
 * Security:
 * API credentials must remain on the backend.
 */

import {
  BrainContractError,
  ERROR_CODES,
  SUPPORTED_LANGUAGES,
  INPUT_SOURCES,
  MEMORY_ROLES,
} from "./brain-contracts.mjs";

import {
  brainConfig,
  getBrainEndpoint,
} from "./brain-config.mjs";


/* -----------------------------------------
   BACKEND ERROR
----------------------------------------- */

export class BackendClientError extends Error {
  constructor(
    message,
    code = "BACKEND_CLIENT_ERROR",
    details = {},
    retryable = false
  ) {
    super(message);

    this.name = "BackendClientError";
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


function validateConfig(config) {
  if (
    !config ||
    !config.backend ||
    !config.limits ||
    !config.language ||
    !Number.isSafeInteger(
      config.backend.requestTimeoutMs
    ) ||
    config.backend.requestTimeoutMs < 1 ||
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
    config.limits.maxHistoryMessageLength < 1
  ) {
    throw new BackendClientError(
      "Valid Brain configuration is required.",
      "INVALID_CONFIG"
    );
  }
}


/* -----------------------------------------
   REQUEST NORMALIZATION
----------------------------------------- */

function normalizeRequest(input, config) {
  const rawMessage =
    typeof input === "string"
      ? input
      : input?.originalMessage ?? input?.message;

  if (!isNonEmptyString(rawMessage)) {
    throw new BackendClientError(
      "A non-empty message is required.",
      ERROR_CODES.EMPTY_MESSAGE
    );
  }

  const message = rawMessage.trim();

  if (
    message.length >
    config.limits.maxMessageLength
  ) {
    throw new BackendClientError(
      "Message exceeds the configured limit.",
      "MESSAGE_TOO_LONG",
      {
        maximum: config.limits.maxMessageLength,
        actual: message.length,
      }
    );
  }


  /* LANGUAGE */

  const language =
    typeof input === "string"
      ? config.language.default
      : input.language ?? config.language.default;

  if (
    !SUPPORTED_LANGUAGES.includes(language) ||
    !config.language.supported.includes(language)
  ) {
    throw new BackendClientError(
      "Unsupported request language.",
      ERROR_CODES.INVALID_LANGUAGE,
      { language }
    );
  }


  /* INPUT SOURCE */

  const source =
    typeof input === "string"
      ? "TEXT"
      : input.source ?? "TEXT";

  if (!INPUT_SOURCES.includes(source)) {
    throw new BackendClientError(
      "Unsupported input source.",
      "INVALID_INPUT_SOURCE",
      { source }
    );
  }


  /* SESSION ID */

  const sessionId =
    typeof input === "string"
      ? null
      : input.sessionId ?? null;

  if (
    sessionId !== null &&
    (
      !isNonEmptyString(sessionId) ||
      sessionId.trim().length > 200
    )
  ) {
    throw new BackendClientError(
      "Invalid session ID.",
      "INVALID_SESSION_ID"
    );
  }


  /* REQUEST ID */

  const requestId =
    typeof input === "string"
      ? null
      : input.requestId ?? null;

  if (
    requestId !== null &&
    (
      !isNonEmptyString(requestId) ||
      requestId.length > 200
    )
  ) {
    throw new BackendClientError(
      "Invalid request ID.",
      "INVALID_REQUEST_ID"
    );
  }


  /* CONVERSATION HISTORY */

  const rawHistory =
    typeof input === "string"
      ? []
      : input.context?.history ?? [];

  if (!Array.isArray(rawHistory)) {
    throw new BackendClientError(
      "Conversation history must be an array.",
      "INVALID_CONVERSATION_HISTORY"
    );
  }

  if (
    rawHistory.length >
    config.limits.maxHistoryMessages
  ) {
    throw new BackendClientError(
      "Conversation history exceeds the configured limit.",
      "HISTORY_LIMIT_EXCEEDED",
      {
        maximum: config.limits.maxHistoryMessages,
        actual: rawHistory.length,
      }
    );
  }

  const history = rawHistory.map(
    (item, index) => {
      if (
        !isPlainObject(item) ||
        !MEMORY_ROLES.includes(item.role) ||
        !isNonEmptyString(item.content)
      ) {
        throw new BackendClientError(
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
        throw new BackendClientError(
          "Conversation history message is too long.",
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
    message,
    requestId,
    sessionId,
    language,
    source,

    context: Object.freeze({
      history: Object.freeze(history),
    }),
  });
}


/* -----------------------------------------
   BACKEND PAYLOAD
----------------------------------------- */

function createBackendPayload(request) {
  /*
   * "message" remains the primary field
   * for compatibility with the existing Worker.
   *
   * Additional fields are sent for future
   * backend-side context and session support.
   */

  return Object.freeze({
    message: request.message,

    requestId: request.requestId,

    sessionId: request.sessionId,

    language: request.language,

    source: request.source,

    context: {
      history: request.context.history,
    },
  });
}


/* -----------------------------------------
   RESPONSE READER
----------------------------------------- */

async function readJsonResponse(response) {
  let rawText;

  try {
    rawText = await response.text();

  } catch (error) {
    throw new BackendClientError(
      "Could not read the backend response.",
      "RESPONSE_READ_FAILED",
      {
        status: response.status,
        cause: error?.message,
      },
      true
    );
  }

  if (
    typeof rawText !== "string" ||
    !rawText.trim()
  ) {
    throw new BackendClientError(
      "Backend returned an empty response.",
      "EMPTY_BACKEND_RESPONSE",
      {
        status: response.status,
      },
      response.status >= 500
    );
  }

  try {
    return JSON.parse(rawText);

  } catch {
    throw new BackendClientError(
      "Backend returned invalid JSON.",
      "INVALID_BACKEND_JSON",
      {
        status: response.status,
      },
      false
    );
  }
}


/* -----------------------------------------
   BACKEND CLIENT
----------------------------------------- */

export class BackendClient {
  constructor(options = {}) {
    this.config =
      options.config ?? brainConfig;

    validateConfig(this.config);

    this.fetchImpl =
      options.fetchImpl ?? globalThis.fetch;

    if (typeof this.fetchImpl !== "function") {
      throw new BackendClientError(
        "Fetch API is not available.",
        "FETCH_NOT_AVAILABLE"
      );
    }
  }


  /* ---------------------------------------
     COMMON HTTP REQUEST
  --------------------------------------- */

  async request(
    endpoint,
    payload = null,
    options = {}
  ) {
    const timeoutMs =
      options.timeoutMs ??
      this.config.backend.requestTimeoutMs;

    if (
      !Number.isSafeInteger(timeoutMs) ||
      timeoutMs < 1
    ) {
      throw new BackendClientError(
        "Invalid request timeout.",
        "INVALID_TIMEOUT"
      );
    }

    const controller = new AbortController();

    const timeout = setTimeout(
      () => controller.abort(),
      timeoutMs
    );

    try {
      const url = getBrainEndpoint(
        this.config,
        endpoint
      );

      const isHealth =
        endpoint === "health";

      const requestOptions = {
        method: isHealth ? "GET" : "POST",

        headers: {
          Accept: "application/json",
        },

        signal: controller.signal,
      };

      if (!isHealth) {
        if (!isPlainObject(payload)) {
          throw new BackendClientError(
            "A valid backend payload is required.",
            "INVALID_BACKEND_PAYLOAD"
          );
        }

        requestOptions.headers[
          "Content-Type"
        ] = "application/json";

        requestOptions.body =
          JSON.stringify(payload);
      }

      const response = await this.fetchImpl(
        url,
        requestOptions
      );

      const data = await readJsonResponse(
        response
      );

      if (!response.ok) {
        const backendMessage =
          typeof data?.error === "string"
            ? data.error
            : typeof data?.message === "string"
              ? data.message
              : `Backend HTTP error ${response.status}.`;

        throw new BackendClientError(
          backendMessage,
          "BACKEND_HTTP_ERROR",
          {
            status: response.status,
          },
          [408, 429, 500, 502, 503, 504].includes(
            response.status
          )
        );
      }

      return Object.freeze({
        status: response.status,
        data,
      });

    } catch (error) {
      if (error instanceof BackendClientError) {
        throw error;
      }

      if (error instanceof BrainContractError) {
        throw new BackendClientError(
          error.message,
          error.code,
          error.details
        );
      }

      if (error?.name === "AbortError") {
        throw new BackendClientError(
          "Backend request timed out.",
          ERROR_CODES.TIMEOUT,
          {
            timeoutMs,
          },
          true
        );
      }

      throw new BackendClientError(
        "Could not connect to the JARVIS backend.",
        ERROR_CODES.BACKEND_UNAVAILABLE,
        {
          cause:
            error?.message ??
            "Unknown network error.",
        },
        true
      );

    } finally {
      clearTimeout(timeout);
    }
  }


  /* ---------------------------------------
     SEND MESSAGE TO AI BACKEND
  --------------------------------------- */

  async sendMessage(input, options = {}) {
    const request = normalizeRequest(
      input,
      this.config
    );

    const payload = createBackendPayload(
      request
    );

    const result = await this.request(
      "chat",
      payload,
      options
    );

    const reply =
      result.data?.reply;

    if (!isNonEmptyString(reply)) {
      throw new BackendClientError(
        "Backend response does not contain a valid reply.",
        ERROR_CODES.INVALID_RESPONSE,
        {
          status: result.status,
          requestId: request.requestId,
        }
      );
    }

    return Object.freeze({
      ok: true,

      reply: reply.trim(),

      status: result.status,

      requestId:
        result.data.requestId ??
        request.requestId,

      sessionId:
        request.sessionId,

      language:
        request.language,
    });
  }


  /* ---------------------------------------
     BACKEND HEALTH CHECK
  --------------------------------------- */

  async healthCheck(options = {}) {
    const result = await this.request(
      "health",
      null,
      options
    );

    return Object.freeze({
      ok: true,

      status: result.status,

      data: result.data,
    });
  }
}


/* -----------------------------------------
   FACTORY
----------------------------------------- */

export function createBackendClient(options = {}) {
  return new BackendClient(options);
}


/* -----------------------------------------
   DEFAULT BACKEND CLIENT
----------------------------------------- */

export const backendClient =
  createBackendClient();
