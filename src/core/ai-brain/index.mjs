/**
 * JARVIS AI BRAIN
 * FILE 10: CENTRAL PUBLIC ENTRY POINT
 *
 * Single official entry point for the complete AI Brain.
 *
 * Connected modules:
 * 01 - Brain Contracts
 * 02 - Brain Configuration
 * 03 - Conversation Memory
 * 04 - Context Builder
 * 05 - Intent Classifier
 * 06 - Backend Client
 * 07 - Reasoning Engine
 * 08 - Brain Orchestrator
 *
 * SECURITY:
 * This module does not execute Android device actions.
 */

export * from "./brain-contracts.mjs";
export * from "./brain-config.mjs";
export * from "./conversation-memory.mjs";
export * from "./context-builder.mjs";
export * from "./intent-classifier.mjs";
export * from "./backend-client.mjs";
export * from "./reasoning-engine.mjs";
export * from "./brain-orchestrator.mjs";


import {
  brainOrchestrator,
} from "./brain-orchestrator.mjs";

import {
  backendClient,
} from "./backend-client.mjs";


/**
 * Main Central Brain API.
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
 * Alternative public processing API.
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


/**
 * Backend health check.
 */
export async function checkBrainBackend(
  options = {}
) {
  return backendClient.healthCheck(
    options
  );
}


/**
 * Read conversation history.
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
 * Clear conversation history.
 */
export function clearBrainConversation(
  sessionId
) {
  return brainOrchestrator.clearConversation(
    sessionId
  );
}


/**
 * Local Brain status.
 *
 * This does not claim that the remote backend
 * is online or verified.
 */
export function getBrainStatus() {
  return Object.freeze({
    name: "JARVIS AI BRAIN",
    version: "1.1.0",
    status: "READY",
    entryPoint: "CENTRAL_PUBLIC_API",
    reasoningAvailable: true,
    conversationMemoryAvailable: true,
    backendHealthVerified: false,
    deviceActionExecution: false,
  });
}
