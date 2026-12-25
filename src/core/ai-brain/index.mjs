/**
 * JARVIS AI BRAIN
 * CENTRAL PUBLIC ENTRY POINT
 *
 * Official public entry point for the complete
 * JARVIS Central AI Brain.
 *
 * CONNECTED MODULES:
 * 01 - Brain Contracts
 * 02 - Brain Configuration
 * 03 - Conversation Memory
 * 04 - Context Builder
 * 05 - Intent Classifier
 * 06 - Backend Client
 * 07 - Reasoning Engine
 * 08 - Brain Orchestrator
 * 09 - Assumption Detector
 * 10 - Strategy Recommender
 *
 * SECURITY:
 * This entry point does not directly execute
 * Android device actions.
 *
 * Device execution requires a separate,
 * permission-controlled execution layer.
 */

/* -----------------------------------------
   PUBLIC MODULE EXPORTS
----------------------------------------- */

export * from "./brain-contracts.mjs";

export * from "./brain-config.mjs";

export * from "./conversation-memory.mjs";

export * from "./context-builder.mjs";

export * from "./intent-classifier.mjs";

export * from "./backend-client.mjs";

export * from "./reasoning-engine.mjs";

export * from "./assumption-detector.mjs";

export * from "./strategy-recommender.mjs";

export * from "./brain-orchestrator.mjs";


/* -----------------------------------------
   CENTRAL BRAIN DEPENDENCIES
----------------------------------------- */

import {
  brainOrchestrator,
} from "./brain-orchestrator.mjs";

import {
  backendClient,
} from "./backend-client.mjs";


/* -----------------------------------------
   MAIN BRAIN PROCESSING API
----------------------------------------- */

/**
 * Main public method for processing
 * user messages through the Central Brain.
 */
export async function processBrainMessage(
  input,
  options = {}
) {
  return brainOrchestrator.process(
    input,
    options
  );
}


/**
 * Alternative public processing method.
 */
export async function processBrainRequest(
  input,
  options = {}
) {
  return brainOrchestrator.process(
    input,
    options
  );
}


/* -----------------------------------------
   BACKEND API
----------------------------------------- */

/**
 * Checks the configured remote backend.
 *
 * This performs a real health request
 * when invoked. It does not assume the
 * backend is online.
 */
export async function checkBrainBackend(
  options = {}
) {
  return backendClient.healthCheck(
    options
  );
}


/* -----------------------------------------
   CONVERSATION MEMORY API
----------------------------------------- */

/**
 * Reads conversation history.
 */
export function getBrainConversation(
  sessionId,
  options = {}
) {
  return brainOrchestrator.getConversationHistory(
    sessionId,
    options
  );
}


/**
 * Clears conversation history.
 */
export function clearBrainConversation(
  sessionId
) {
  return brainOrchestrator.clearConversation(
    sessionId
  );
}


/* -----------------------------------------
   CENTRAL BRAIN STATUS
----------------------------------------- */

/**
 * Returns local module status.
 *
 * This does not claim that:
 * - Remote API is online.
 * - Android execution is connected.
 * - Device actions have been executed.
 */
export function getBrainStatus() {
  return Object.freeze({
    name: "JARVIS AI BRAIN",

    version: "1.1.0",

    status: "READY",

    entryPoint: "CENTRAL_PUBLIC_API",

    modules: Object.freeze({
      contracts: true,
      configuration: true,
      conversationMemory: true,
      contextBuilder: true,
      intentClassifier: true,
      backendClient: true,
      reasoningEngine: true,
      assumptionDetector: true,
      strategyRecommender: true,
      brainOrchestrator: true,
    }),

    reasoningAvailable: true,

    conversationMemoryAvailable: true,

    assumptionDetectionAvailable: true,

    strategyRecommendationAvailable: true,

    backendConfigured: true,

    backendHealthVerified: false,

    deviceActionExecution: false,
  });
}
