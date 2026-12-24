
import { brainConfig } from "./brain-config.mjs";

export const MEMORY_ROLES = Object.freeze({
  USER: "user",
  ASSISTANT: "assistant",
  SYSTEM: "system",
});

export class ConversationMemoryError extends Error {
  constructor(message, code = "MEMORY_ERROR", details = {}) {
    super(message);
    this.name = "ConversationMemoryError";
    this.code = code;
    this.details = details;
  }
}

function createId() {
  if (
    globalThis.crypto &&
    typeof globalThis.crypto.randomUUID === "function"
  ) {
    return globalThis.crypto.randomUUID();
  }

  return `session-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2)}`;
}

function validateSessionId(sessionId) {
  if (
    typeof sessionId !== "string" ||
    sessionId.trim().length === 0 ||
    sessionId.length > 200
  ) {
    throw new ConversationMemoryError(
      "A valid sessionId is required.",
      "INVALID_SESSION_ID"
    );
  }

  return sessionId.trim();
}

function validateMessage(message, maxLength) {
  if (
    message === null ||
    typeof message !== "object" ||
    Array.isArray(message)
  ) {
    throw new ConversationMemoryError(
      "Message must be an object.",
      "INVALID_MESSAGE"
    );
  }

  const { role, content } = message;

  if (!Object.values(MEMORY_ROLES).includes(role)) {
    throw new ConversationMemoryError(
      "Message role must be user, assistant, or system.",
      "INVALID_MESSAGE_ROLE",
      { role }
    );
  }

  if (
    typeof content !== "string" ||
    content.trim().length === 0
  ) {
    throw new ConversationMemoryError(
      "Message content must be a non-empty string.",
      "INVALID_MESSAGE_CONTENT"
    );
  }

  if (content.length > maxLength) {
    throw new ConversationMemoryError(
      `Message exceeds maximum length of ${maxLength}.`,
      "MESSAGE_TOO_LONG",
      { maxLength, actualLength: content.length }
    );
  }

  return {
    role,
    content,
  };
}

function cloneMessage(message) {
  return Object.freeze({
    id: message.id,
    role: message.role,
    content: message.content,
    timestamp: message.timestamp,
  });
}

function cloneSession(session) {
  return Object.freeze({
    sessionId: session.sessionId,
    createdAt: session.createdAt,
    updatedAt: session.updatedAt,
    messageCount: session.messages.length,
    messages: Object.freeze(
      session.messages.map(cloneMessage)
    ),
  });
}

export class ConversationMemory {
  constructor(options = {}) {
    const config = options.config ?? brainConfig;

    if (!config || !config.limits) {
      throw new ConversationMemoryError(
        "Valid Brain configuration is required.",
        "INVALID_CONFIG"
      );
    }

    this.maxMessages = options.maxMessages ??
      config.limits.maxHistoryMessages;

    this.maxMessageLength = options.maxMessageLength ??
      config.limits.maxHistoryMessageLength;

    if (
      !Number.isSafeInteger(this.maxMessages) ||
      this.maxMessages < 1
    ) {
      throw new ConversationMemoryError(
        "maxMessages must be a positive integer.",
        "INVALID_MEMORY_LIMIT"
      );
    }

    if (
      !Number.isSafeInteger(this.maxMessageLength) ||
      this.maxMessageLength < 1
    ) {
      throw new ConversationMemoryError(
        "maxMessageLength must be a positive integer.",
        "INVALID_MESSAGE_LIMIT"
      );
    }

    this.clock = options.clock ?? (() => new Date());

    if (typeof this.clock !== "function") {
      throw new ConversationMemoryError(
        "clock must be a function.",
        "INVALID_CLOCK"
      );
    }

    this.sessions = new Map();
  }

  getSession(sessionId) {
    const id = validateSessionId(sessionId);
    const session = this.sessions.get(id);

    if (!session) {
      throw new ConversationMemoryError(
        `Session not found: ${id}`,
        "SESSION_NOT_FOUND",
        { sessionId: id }
      );
    }

    return session;
  }

  createSession(sessionId = createId()) {
    const id = validateSessionId(sessionId);

    if (this.sessions.has(id)) {
      throw new ConversationMemoryError(
        `Session already exists: ${id}`,
        "SESSION_ALREADY_EXISTS",
        { sessionId: id }
      );
    }

    const now = this.getTimestamp();

    const session = {
      sessionId: id,
      createdAt: now,
      updatedAt: now,
      messages: [],
    };

    this.sessions.set(id, session);

    return cloneSession(session);
  }

  getTimestamp() {
    const value = this.clock();

    const date = value instanceof Date
      ? value
      : new Date(value);

    if (Number.isNaN(date.getTime())) {
      throw new ConversationMemoryError(
        "Clock returned an invalid timestamp.",
        "INVALID_TIMESTAMP"
      );
    }

    return date.toISOString();
  }

  appendMessage(sessionId, message) {
    const session = this.getSession(sessionId);

    const validated = validateMessage(
      message,
      this.maxMessageLength
    );

    const timestamp = this.getTimestamp();

    const storedMessage = {
      id: createId(),
      role: validated.role,
      content: validated.content,
      timestamp,
    };

    session.messages.push(storedMessage);

    if (session.messages.length > this.maxMessages) {
      session.messages.splice(
        0,
        session.messages.length - this.maxMessages
      );
    }

    session.updatedAt = timestamp;

    return cloneMessage(storedMessage);
  }

  getHistory(sessionId, options = {}) {
    const session = this.getSession(sessionId);

    const limit = options.limit ?? this.maxMessages;

    if (
      !Number.isSafeInteger(limit) ||
      limit < 0
    ) {
      throw new ConversationMemoryError(
        "History limit must be a non-negative integer.",
        "INVALID_HISTORY_LIMIT"
      );
    }

    const messages = limit === 0
      ? []
      : session.messages.slice(-limit);

    return Object.freeze(
      messages.map(cloneMessage)
    );
  }

  getLastMessage(sessionId) {
    const session = this.getSession(sessionId);

    if (session.messages.length === 0) {
      return null;
    }

    return cloneMessage(
      session.messages[session.messages.length - 1]
    );
  }

  getSessionSnapshot(sessionId) {
    return cloneSession(this.getSession(sessionId));
  }

  hasSession(sessionId) {
    const id = validateSessionId(sessionId);
    return this.sessions.has(id);
  }

  listSessions() {
    return Object.freeze(
      Array.from(this.sessions.values()).map((session) =>
        Object.freeze({
          sessionId: session.sessionId,
          createdAt: session.createdAt,
          updatedAt: session.updatedAt,
          messageCount: session.messages.length,
        })
      )
    );
  }

  clearHistory(sessionId) {
    const session = this.getSession(sessionId);

    session.messages = [];
    session.updatedAt = this.getTimestamp();

    return cloneSession(session);
  }

  deleteSession(sessionId) {
    const id = validateSessionId(sessionId);

    if (!this.sessions.has(id)) {
      return false;
    }

    return this.sessions.delete(id);
  }

  clearAll() {
    const count = this.sessions.size;
    this.sessions.clear();

    return count;
  }

  getStats() {
    let totalMessages = 0;

    for (const session of this.sessions.values()) {
      totalMessages += session.messages.length;
    }

    return Object.freeze({
      sessionCount: this.sessions.size,
      totalMessages,
      maxMessagesPerSession: this.maxMessages,
      maxMessageLength: this.maxMessageLength,
    });
  }
}

export function createConversationMemory(options = {}) {
  return new ConversationMemory(options);
}

export const conversationMemory =
  createConversationMemory();
