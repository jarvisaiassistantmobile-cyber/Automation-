
/**
 * JARVIS AI BRAIN
 * FILE 09: BRAIN ORCHESTRATOR TESTS
 *
 * Tests:
 * 1. Successful Brain processing.
 * 2. Conversation history integration.
 * 3. Clarification handling.
 * 4. Backend failure propagation.
 * 5. Invalid input rejection.
 * 6. Invalid reasoning response handling.
 *
 * Uses real:
 * - Brain Configuration
 * - Conversation Memory
 * - Context Builder
 * - Reasoning Engine
 * - Brain Orchestrator
 *
 * External backend calls are replaced with controlled test doubles.
 */

import test from "node:test";
import assert from "node:assert/strict";

import {
  createBrainConfig,
} from "../../src/core/ai-brain/brain-config.mjs";

import {
  ConversationMemory,
} from "../../src/core/ai-brain/conversation-memory.mjs";

import {
  ContextBuilder,
} from "../../src/core/ai-brain/context-builder.mjs";

import {
  createReasoningEngine,
} from "../../src/core/ai-brain/reasoning-engine.mjs";

import {
  createBrainOrchestrator,
} from "../../src/core/ai-brain/brain-orchestrator.mjs";

import {
  BackendClientError,
} from "../../src/core/ai-brain/backend-client.mjs";


function createTestHarness(options = {}) {
  const config = createBrainConfig();

  const memory = new ConversationMemory({
    config,
  });

  const contextBuilder = new ContextBuilder({
    config,
    memory,
  });

  let backendCallCount = 0;

  const backendClient = {
    async sendMessage(input) {
      backendCallCount += 1;

      if (options.backendError) {
        throw options.backendError;
      }

      return {
        ok: true,
        reply:
          options.backendReply ??
          `JARVIS received: ${input.originalMessage}`,
        status: 200,
        requestId: "test-backend-request",
      };
    },
  };

  const classifier = {
    classify(request) {
      return Object.freeze({
        type: options.clarificationRequired
          ? "UNKNOWN"
          : "QUESTION",

        goal: request.originalMessage,

        entities: [],
        constraints: [],
        assumptions: [],
        uncertainty: options.clarificationRequired
          ? ["More information is required."]
          : [],

        clarificationRequired:
          Boolean(options.clarificationRequired),
      });
    },
  };

  const reasoningEngine = createReasoningEngine({
    config,
    classifier,
    backendClient,
  });

  const observedRequests = [];

  const reasoningSpy = {
    async reason(request, backendOptions) {
      observedRequests.push(request);

      if (options.invalidReasoningResult) {
        return options.invalidReasoningResult;
      }

      return reasoningEngine.reason(
        request,
        backendOptions
      );
    },
  };

  const orchestrator = createBrainOrchestrator({
    config,
    contextBuilder,
    reasoningEngine: reasoningSpy,
  });

  return {
    config,
    memory,
    contextBuilder,
    reasoningEngine,
    orchestrator,
    observedRequests,

    get backendCallCount() {
      return backendCallCount;
    },
  };
}


test(
  "Brain Orchestrator processes a valid request successfully",
  async () => {
    const harness = createTestHarness({
      backendReply: "నమస్కారం! నేను JARVIS.",
    });

    const response =
      await harness.orchestrator.process({
        message: "Hello JARVIS",
        language: "ENGLISH",
      });

    assert.equal(
      response.status,
      "COMPLETED"
    );

    assert.equal(
      response.message,
      "నమస్కారం! నేను JARVIS."
    );

    assert.equal(
      response.intent.type,
      "QUESTION"
    );

    assert.equal(
      response.metadata.backendUsed,
      true
    );

    assert.equal(
      response.metadata.actionExecuted,
      false
    );

    assert.ok(response.requestId);

    assert.equal(
      harness.backendCallCount,
      1
    );
  }
);


test(
  "Brain Orchestrator preserves conversation history across requests",
  async () => {
    const harness = createTestHarness();

    const sessionId = "jarvis-history-test";

    const firstResponse =
      await harness.orchestrator.process({
        message: "నా పేరు రాము",
        language: "TELUGU",
        sessionId,
      });

    assert.equal(
      firstResponse.status,
      "COMPLETED"
    );

    const secondResponse =
      await harness.orchestrator.process({
        message: "నా పేరు ఏమిటి?",
        language: "TELUGU",
        sessionId,
      });

    assert.equal(
      secondResponse.status,
      "COMPLETED"
    );

    assert.equal(
      harness.observedRequests.length,
      2
    );

    const secondRequest =
      harness.observedRequests[1];

    assert.equal(
      secondRequest.sessionId,
      sessionId
    );

    assert.equal(
      secondRequest.context.history.length,
      2
    );

    assert.equal(
      secondRequest.context.history[0].role,
      "user"
    );

    assert.equal(
      secondRequest.context.history[0].content,
      "నా పేరు రాము"
    );

    assert.equal(
      secondRequest.context.history[1].role,
      "assistant"
    );
  }
);


test(
  "Brain Orchestrator returns NEEDS_CLARIFICATION when required",
  async () => {
    const harness = createTestHarness({
      clarificationRequired: true,
    });

    const response =
      await harness.orchestrator.process({
        message: "ఏదో ఒక పని చేయి",
        language: "TELUGU",
      });

    assert.equal(
      response.status,
      "NEEDS_CLARIFICATION"
    );

    assert.equal(
      response.clarification.required,
      true
    );

    assert.equal(
      response.metadata.backendUsed,
      false
    );

    assert.equal(
      harness.backendCallCount,
      0
    );
  }
);


test(
  "Brain Orchestrator propagates backend failures safely",
  async () => {
    const harness = createTestHarness({
      backendError: new BackendClientError(
        "Test backend unavailable.",
        "BRAIN_BACKEND_UNAVAILABLE",
        {},
        true
      ),
    });

    const response =
      await harness.orchestrator.process({
        message: "JARVIS explain this",
        language: "ENGLISH",
      });

    assert.equal(
      response.status,
      "FAILED"
    );

    assert.equal(
      response.error.code,
      "BACKEND_REASONING_FAILED"
    );

    assert.equal(
      response.error.retryable,
      true
    );

    assert.equal(
      response.error.message,
      "JARVIS AI Brain could not complete this request."
    );
  }
);


test(
  "Brain Orchestrator rejects invalid input with a structured error",
  async () => {
    const harness = createTestHarness();

    const response =
      await harness.orchestrator.process({
        message: "   ",
      });

    assert.equal(
      response.status,
      "FAILED"
    );

    assert.equal(
      response.error.code,
      "BRAIN_EMPTY_MESSAGE"
    );

    assert.equal(
      harness.backendCallCount,
      0
    );

    assert.equal(
      harness.observedRequests.length,
      0
    );
  }
);


test(
  "Brain Orchestrator rejects an invalid reasoning response",
  async () => {
    const harness = createTestHarness({
      invalidReasoningResult: {
        status: "COMPLETED",
        message: "",
      },
    });

    const response =
      await harness.orchestrator.process({
        message: "Explain JARVIS",
        language: "ENGLISH",
      });

    assert.equal(
      response.status,
      "FAILED"
    );

    assert.equal(
      response.error.code,
      "BRAIN_INVALID_RESPONSE"
    );
  }
);


test(
  "Brain Orchestrator stores assistant responses in conversation memory",
  async () => {
    const harness = createTestHarness({
      backendReply: "నేను సిద్ధంగా ఉన్నాను.",
    });

    const response =
      await harness.orchestrator.process({
        message: "హాయ్ JARVIS",
        language: "TELUGU",
        sessionId: "jarvis-memory-test",
      });

    assert.equal(
      response.status,
      "COMPLETED"
    );

    const history =
      harness.memory.getHistory(
        "jarvis-memory-test"
      );

    assert.equal(
      history.length,
      2
    );

    assert.equal(
      history[0].role,
      "user"
    );

    assert.equal(
      history[1].role,
      "assistant"
    );

    assert.equal(
      history[1].content,
      "నేను సిద్ధంగా ఉన్నాను."
    );
  }
);


test(
  "Brain Orchestrator never claims that a device action was executed",
  async () => {
    const harness = createTestHarness();

    const response =
      await harness.orchestrator.process({
        message: "Turn on Bluetooth",
        language: "ENGLISH",
      });

    assert.equal(
      response.status,
      "COMPLETED"
    );

    assert.equal(
      response.metadata.actionExecuted,
      false
    );
  }
);
