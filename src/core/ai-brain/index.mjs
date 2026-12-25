/**
 * JARVIS AI BRAIN
 * FILE 10: CENTRAL PUBLIC ENTRY POINT
 *
 * Purpose:
 * Provides one official entry point for the
 * complete JARVIS AI Brain.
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
 * IMPORTANT:
 * This file does not execute Android device actions.
 * Device execution must go through the separate
 * permission and action-dispatch system.
 */

// --------------------------------------------------
// 1. EXPORT ALL PUBLIC BRAIN MODULES
// --------------------------------------------------

export * from "./brain-contracts.mjs";

export * from "./brain-config.mjs";

export * from "./conversation-memory.mjs";

export * from "./context-builder.mjs";

export * from "./intent-classifier.mjs";

export * from "./backend-client.mjs";

export * from "./reasoning-engine.mjs";

export * from "./brain-orchestrator.mjs";


// --------------------------------------------------
// 2. IMPORT CENTRAL BRAIN SERVICES
// --------------------------------------------------

import {
  brainOrchestrator,
} from "./brain-orchestrator.mjs";

import {
  backendClient,
} from "./backend-client.mjs";


// --------------------------------------------------
// 3. CENTRAL MESSAGE PROCESSING API
// --------------------------------------------------

/**
 * Sends a user message to the Central AI Brain.
 *
 * @param {object} input
 * @param {object} options
 *
 * @returns {Promise<object>}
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


// --------------------------------------------------
// 4. BACKEND HEALTH CHECK API
// --------------------------------------------------

/**
 * Checks whether the configured AI backend
 * is reachable and responding.
 *
 * @param {object} options
 *
 * @returns {Promise<object>}
 */

export async function checkBrainBackend(
  options = {}
) {
  return backendClient.healthCheck(
    options
  );
}


// --------------------------------------------------
// 5. CENTRAL BRAIN STATUS
// --------------------------------------------------

/**
 * Returns a safe, local status snapshot.
 *
 * This does not claim that the backend is online.
 */

export function getBrainStatus() {
  return Object.freeze({
    name: "JARVIS AI BRAIN",
    version: "1.0.0",
    status: "READY",
    entryPoint: "CENTRAL_PUBLIC_API",
    reasoningAvailable: true,
    backendHealthVerified: false,
    deviceActionExecution: false,
  });
}
