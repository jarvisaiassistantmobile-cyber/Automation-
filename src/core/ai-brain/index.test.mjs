
/**
 * JARVIS AI BRAIN
 * FILE 11: CENTRAL PUBLIC API TESTS
 *
 * Verifies the official public entry point.
 *
 * Tests:
 * 1. Public API exports.
 * 2. Brain status.
 * 3. Conversation history access.
 * 4. Conversation clearing.
 * 5. Central module connections.
 *
 * No real backend network calls are made.
 * No Android device actions are executed.
 */

import test from "node:test";
import assert from "node:assert/strict";

import {
  processBrainMessage,
  processBrainRequest,
  checkBrainBackend,
  getBrainConversation,
  clearBrainConversation,
  getBrainStatus,
  conversationMemory,
} from "./index.mjs";


test(
  "Public API exports all required functions",
  () => {
    assert.equal(
      typeof processBrainMessage,
      "function"
    );

    assert.equal(
      typeof processBrainRequest,
      "function"
    );

    assert.equal(
      typeof checkBrainBackend,
      "function"
    );

    assert.equal(
      typeof getBrainConversation,
      "function"
    );

    assert.equal(
      typeof clearBrainConversation,
      "function"
    );

    assert.equal(
      typeof getBrainStatus,
      "function"
    );
  }
);


test(
  "Public API exposes the Central Brain status",
  () => {
    const status = getBrainStatus();

    assert.equal(
      status.name,
      "JARVIS AI BRAIN"
    );

    assert.equal(
      status.status,
      "READY"
    );

    assert.equal(
      status.entryPoint,
      "CENTRAL_PUBLIC_API"
    );

    assert.equal(
      status.reasoningAvailable,
      true
    );

    assert.equal(
      status.conversationMemoryAvailable,
      true
    );

    assert.equal(
      status.backendHealthVerified,
      false
    );

    assert.equal(
      status.deviceActionExecution,
      false
    );

    assert.equal(
      Object.isFrozen(status),
      true
    );
  }
);


test(
  "Public API reads conversation history",
  () => {
    const sessionId =
      `index-api-read-${Date.now()}`;

    conversationMemory.createSession(
      sessionId
    );

    conversationMemory.appendMessage(
      sessionId,
      {
        role: "user",
        content: "హాయ్ JARVIS",
      }
    );

    conversationMemory.appendMessage(
      sessionId,
      {
        role: "assistant",
        content: "నమస్కారం! నేను సిద్ధంగా ఉన్నాను.",
      }
    );

    const history =
      getBrainConversation(sessionId);

    assert.equal(
      history.length,
      2
    );

    assert.equal(
      history[0].role,
      "user"
    );

    assert.equal(
      history[0].content,
      "హాయ్ JARVIS"
    );

    assert.equal(
      history[1].role,
      "assistant"
    );

    assert.equal(
      history[1].content,
      "నమస్కారం! నేను సిద్ధంగా ఉన్నాను."
    );
  }
);


test(
  "Public API clears conversation history",
  () => {
    const sessionId =
      `index-api-clear-${Date.now()}`;

    conversationMemory.createSession(
      sessionId
    );

    conversationMemory.appendMessage(
      sessionId,
      {
        role: "user",
        content: "Test conversation",
      }
    );

    const cleared =
      clearBrainConversation(sessionId);

    assert.equal(
      cleared.messageCount,
      0
    );

    const history =
      getBrainConversation(sessionId);

    assert.equal(
      history.length,
      0
    );
  }
);


test(
  "Public API does not claim device action execution",
  () => {
    const status = getBrainStatus();

    assert.equal(
      status.deviceActionExecution,
      false
    );
  }
);
