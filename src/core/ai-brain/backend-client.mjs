
/**
 * JARVIS AI BRAIN
 * FILE 06: BACKEND CLIENT
 *
 * Connects:
 * File 01 - Brain Contracts
 * File 02 - Brain Configuration
 *
 * Backend contract verified from existing script.js:
 * POST /chat
 * Request:  { "message": "..." }
 * Response: { "reply": "..." }
 *
 * API credentials must remain on the backend.
 */

import {
  BrainContractError,
  ERROR_CODES,
} from "./brain-contracts.mjs";

import {
  brainConfig,
  getBrainEndpoint,
} from "./brain-config.mjs";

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
    !Number.isSafeInteger(
      config.backend.requestTimeoutMs
    ) ||
    config.backend.requestTimeoutMs < 1 ||
    !Number.isSafeInteger(
      config.limits.maxMessageLength
    )
  ) {
    throw new BackendClientError(
      "Valid Brain configuration is required.",
      "INVALID_CONFIG"
    );
  }
}

function normalizeMessage(input, config) {
  const message =
    typeof input === "string"
      ? input
      : input?.originalMessage ?? input?.message;

  if (!isNonEmptyString(message)) {
    throw new BackendClientError(
      "A non-empty message is required.",
      ERROR_CODES.EMPTY_MESSAGE
    );
  }

  const normalized = message.trim();

  if (
    normalized.length >
    config.limits.maxMessageLength
  ) {
    throw new BackendClientError(
      "Message exceeds the configured length limit.",
      "MESSAGE_TOO_LONG",
      {
        maximum: config.limits.maxMessageLength,
        actual: normalized.length,
      }
    );
  }

  return normalized;
}

async function readJsonResponse(response) {
  let rawText;

  try {
    rawText = await response.text();
  } catch {
    throw new BackendClientError(
      "Could not read the backend response.",
      "RESPONSE_READ_FAILED",
      { status: response.status },
      true
    );
  }

  if (!rawText.trim()) {
    throw new BackendClientError(
      "Backend returned an empty response.",
      "EMPTY_BACKEND_RESPONSE",
      { status: response.status },
      response.status >= 500
    );
  }

  try {
    return JSON.parse(rawText);
  } catch {
    throw new BackendClientError(
      "Backend returned invalid JSON.",
      "INVALID_BACKEND_JSON",
      { status: response.status },
      false
    );
  }
}

export class BackendClient {
  constructor(options = {}) {
    this.config = options.config ?? brainConfig;

    validateConfig(this.config);

    this.fetchImpl =
      options.fetchImpl ??
      globalThis.fetch;

    if (typeof this.fetchImpl !== "function") {
      throw new BackendClientError(
        "Fetch API is not available.",
        "FETCH_NOT_AVAILABLE"
      );
    }
  }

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

      const requestOptions = {
        method: endpoint === "health" ? "GET" : "POST",
        headers: {
          Accept: "application/json",
        },
        signal: controller.signal,
      };

      if (endpoint !== "health") {
        requestOptions.headers["Content-Type"] =
          "application/json";

        requestOptions.body = JSON.stringify(payload);
      }

      const response = await this.fetchImpl(
        url,
        requestOptions
      );

      const data = await readJsonResponse(response);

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
          [429, 502, 503, 504].includes(
            response.status
          )
        );
      }

      return {
        status: response.status,
        data,
      };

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
          { timeoutMs },
          true
        );
      }

      throw new BackendClientError(
        "Could not connect to the JARVIS backend.",
        ERROR_CODES.BACKEND_UNAVAILABLE,
        {
          cause: error?.message ?? "Unknown network error",
        },
        true
      );

    } finally {
      clearTimeout(timeout);
    }
  }

  async sendMessage(input, options = {}) {
    const message = normalizeMessage(
      input,
      this.config
    );

    const result = await this.request(
      "chat",
      { message },
      options
    );

    const reply = result.data?.reply;

    if (!isNonEmptyString(reply)) {
      throw new BackendClientError(
        "Backend response does not contain a valid reply.",
        ERROR_CODES.INVALID_RESPONSE,
        {
          status: result.status,
        }
      );
    }

    return Object.freeze({
      ok: true,
      reply: reply.trim(),
      status: result.status,
      requestId:
        result.data.requestId ?? null,
    });
  }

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

export function createBackendClient(options = {}) {
  return new BackendClient(options);
}

export const backendClient =
  createBackendClient();
