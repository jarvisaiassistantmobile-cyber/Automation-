
/**
 * JARVIS AI BRAIN
 * MODULE: STRATEGY RECOMMENDER
 *
 * Connects:
 * - Brain Contracts
 * - Intent Classifier
 * - Assumption Detector
 * - Reasoning Engine (future integration)
 * - Brain Orchestrator (future integration)
 *
 * Responsibilities:
 * 1. Recommend a strategy based on detected intent.
 * 2. Identify the modules required for a task.
 * 3. Create an ordered execution plan.
 * 4. Detect when clarification is required.
 * 5. Identify actions that require user approval.
 *
 * SECURITY:
 * This module only recommends strategies.
 * It NEVER executes device actions.
 * It NEVER bypasses permission checks.
 */

import {
  INTENT_TYPES,
} from "./brain-contracts.mjs";


export class StrategyRecommenderError extends Error {
  constructor(
    message,
    code = "STRATEGY_RECOMMENDER_ERROR",
    details = {}
  ) {
    super(message);
    this.name = "StrategyRecommenderError";
    this.code = code;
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


function isNonEmptyString(value) {
  return (
    typeof value === "string" &&
    value.trim().length > 0
  );
}


function normalizeAssumptions(value) {
  if (value == null) {
    return [];
  }

  // Supports Assumption Detector output.
  if (isPlainObject(value)) {
    if (Array.isArray(value.assumptions)) {
      return value.assumptions;
    }

    throw new StrategyRecommenderError(
      "Invalid assumption analysis result.",
      "INVALID_ASSUMPTIONS"
    );
  }

  if (!Array.isArray(value)) {
    throw new StrategyRecommenderError(
      "Assumptions must be an array or detector result.",
      "INVALID_ASSUMPTIONS"
    );
  }

  return value;
}


function normalizeUncertainty(value) {
  if (value == null) {
    return [];
  }

  if (!Array.isArray(value)) {
    throw new StrategyRecommenderError(
      "Uncertainty must be an array.",
      "INVALID_UNCERTAINTY"
    );
  }

  return value;
}


const STRATEGIES = Object.freeze({
  QUESTION: {
    name: "ANSWER_QUERY",
    description: "Understand the question and prepare a clear answer.",
    modules: [
      "CONTEXT_ANALYZER",
      "INTENT_ANALYZER",
      "REASONING_ENGINE",
      "RESPONSE_GENERATOR"
    ],
    steps: [
      "Understand the user's question.",
      "Check relevant conversation context.",
      "Generate and validate the answer."
    ],
    risk: "LOW",
    approvalRequired: false
  },

  INFORMATION_REQUEST: {
    name: "RESEARCH_AND_ANSWER",
    description: "Gather relevant information and prepare a supported answer.",
    modules: [
      "CONTEXT_ANALYZER",
      "INTENT_ANALYZER",
      "INFORMATION_RETRIEVAL",
      "REASONING_ENGINE",
      "RESPONSE_GENERATOR"
    ],
    steps: [
      "Understand the information requested.",
      "Identify the required information sources.",
      "Gather and evaluate relevant information.",
      "Prepare the answer."
    ],
    risk: "LOW",
    approvalRequired: false
  },

  COMMAND: {
    name: "CONTROLLED_COMMAND",
    description: "Interpret the command and identify the required operation.",
    modules: [
      "INTENT_ANALYZER",
      "ASSUMPTION_DETECTOR",
      "PERMISSION_MANAGER",
      "ACTION_PLANNER",
      "VERIFICATION_ENGINE"
    ],
    steps: [
      "Understand the requested command.",
      "Check missing information.",
      "Check permissions and action safety.",
      "Prepare the operation plan.",
      "Verify the result after authorized execution."
    ],
    risk: "MEDIUM",
    approvalRequired: true
  },

  CREATION_REQUEST: {
    name: "AI_CREATION_PIPELINE",
    description: "Plan the creation of the requested digital output.",
    modules: [
      "INTENT_ANALYZER",
      "CONTEXT_ANALYZER",
      "ASSUMPTION_DETECTOR",
      "REQUIREMENTS_ANALYZER",
      "ARCHITECTURE_PLANNER",
      "AI_BUILDER",
      "VALIDATION_ENGINE"
    ],
    steps: [
      "Understand the requested creation.",
      "Identify requirements and constraints.",
      "Ask about missing critical requirements.",
      "Prepare the architecture.",
      "Generate the requested output.",
      "Validate the generated result."
    ],
    risk: "MEDIUM",
    approvalRequired: false
  },

  AUTOMATION_REQUEST: {
    name: "AUTOMATION_CREATION_PIPELINE",
    description: "Design and validate an automation workflow.",
    modules: [
      "INTENT_ANALYZER",
      "ASSUMPTION_DETECTOR",
      "CONTEXT_ANALYZER",
      "WORKFLOW_PLANNER",
      "DEPENDENCY_ANALYZER",
      "PERMISSION_MANAGER",
      "AUTOMATION_BUILDER",
      "VERIFICATION_ENGINE"
    ],
    steps: [
      "Understand the automation goal.",
      "Identify triggers and expected outcomes.",
      "Detect missing requirements.",
      "Build the workflow plan.",
      "Check dependencies and permissions.",
      "Prepare the automation.",
      "Validate the workflow before activation."
    ],
    risk: "HIGH",
    approvalRequired: true
  },

  DEVICE_CONTROL: {
    name: "ANDROID_DEVICE_CONTROL",
    description: "Prepare a permission-controlled Android device operation.",
    modules: [
      "INTENT_ANALYZER",
      "ASSUMPTION_DETECTOR",
      "DEVICE_CAPABILITY_CHECKER",
      "PERMISSION_MANAGER",
      "ACTION_PLANNER",
      "ANDROID_ACTION_DISPATCHER",
      "VERIFICATION_ENGINE"
    ],
    steps: [
      "Identify the requested device operation.",
      "Check whether the target is clear.",
      "Check Android capability and permissions.",
      "Request approval when required.",
      "Prepare the authorized action.",
      "Verify the actual device result."
    ],
    risk: "HIGH",
    approvalRequired: true
  },

  TROUBLESHOOTING: {
    name: "DIAGNOSTIC_AND_REPAIR",
    description: "Analyze a problem and recommend a safe repair.",
    modules: [
      "INTENT_ANALYZER",
      "CONTEXT_ANALYZER",
      "ERROR_ANALYZER",
      "ROOT_CAUSE_ANALYZER",
      "REPAIR_PLANNER",
      "VALIDATION_ENGINE",
      "RECOVERY_MANAGER"
    ],
    steps: [
      "Understand the reported problem.",
      "Collect relevant diagnostic context.",
      "Identify possible root causes.",
      "Prepare a repair strategy.",
      "Validate the proposed repair.",
      "Verify the result after authorized changes."
    ],
    risk: "MEDIUM",
    approvalRequired: true
  },

  MULTI_STEP_GOAL: {
    name: "MULTI_STEP_ORCHESTRATION",
    description: "Break the goal into coordinated and verifiable tasks.",
    modules: [
      "INTENT_ANALYZER",
      "CONTEXT_ANALYZER",
      "ASSUMPTION_DETECTOR",
      "GOAL_DECOMPOSER",
      "DEPENDENCY_ANALYZER",
      "TASK_SCHEDULER",
      "CENTRAL_ORCHESTRATOR",
      "VERIFICATION_ENGINE",
      "RECOVERY_MANAGER"
    ],
    steps: [
      "Understand the complete goal.",
      "Break the goal into smaller tasks.",
      "Identify task dependencies.",
      "Select the required modules.",
      "Prepare the execution sequence.",
      "Verify each completed task.",
      "Recover safely from failures."
    ],
    risk: "MEDIUM",
    approvalRequired: false
  },

  UNKNOWN: {
    name: "CLARIFICATION_FIRST",
    description: "Ask the user for clarification before selecting a strategy.",
    modules: [
      "INTENT_ANALYZER",
      "UNCERTAINTY_ANALYZER",
      "ASSUMPTION_DETECTOR",
      "CLARIFICATION_MANAGER"
    ],
    steps: [
      "Identify what is unclear.",
      "Find the missing information.",
      "Ask the user a focused question.",
      "Re-evaluate the request after clarification."
    ],
    risk: "LOW",
    approvalRequired: false
  }
});


export class StrategyRecommender {

  recommend(input = {}) {
    if (!isPlainObject(input)) {
      throw new StrategyRecommenderError(
        "Input must be a plain object.",
        "INVALID_INPUT"
      );
    }

    const intent = input.intent;

    if (!isPlainObject(intent)) {
      throw new StrategyRecommenderError(
        "A valid intent object is required.",
        "INVALID_INTENT"
      );
    }

    if (!INTENT_TYPES.includes(intent.type)) {
      throw new StrategyRecommenderError(
        "Unsupported intent type.",
        "UNSUPPORTED_INTENT",
        { type: intent.type }
      );
    }

    if (!isNonEmptyString(intent.goal)) {
      throw new StrategyRecommenderError(
        "Intent goal is required.",
        "MISSING_GOAL"
      );
    }

    const assumptions = normalizeAssumptions(
      input.assumptions
    );

    const uncertainty = normalizeUncertainty(
      input.uncertainty ?? intent.uncertainty
    );

    const hasUnconfirmedAssumptions =
      assumptions.some((item) => {
        return (
          isPlainObject(item) &&
          item.confirmed !== true
        );
      });

    const clarificationRequired =
      Boolean(intent.clarificationRequired) ||
      assumptions.some((item) =>
        isPlainObject(item) &&
        item.requiresConfirmation === true &&
        item.confirmed !== true
      );

    const strategy =
      STRATEGIES[intent.type];

    const needsClarification =
      clarificationRequired ||
      (
        intent.type === "UNKNOWN" &&
        uncertainty.length > 0
      );

    const selected = needsClarification
      ? STRATEGIES.UNKNOWN
      : strategy;

    const steps = [
      ...selected.steps
    ];

    if (hasUnconfirmedAssumptions) {
      steps.unshift(
        "Resolve unconfirmed assumptions with the user."
      );
    }

    return Object.freeze({
      recommended: true,

      goal: intent.goal.trim(),

      intentType: intent.type,

      strategy: selected.name,

      description: selected.description,

      requiredModules: Object.freeze([
        ...selected.modules
      ]),

      executionPlan: Object.freeze(
        steps.map((description, index) =>
          Object.freeze({
            step: index + 1,
            description
          })
        )
      ),

      risk: selected.risk,

      approvalRequired:
        selected.approvalRequired,

      clarificationRequired:
        needsClarification,

      assumptionsCount:
        assumptions.length,

      uncertaintyCount:
        uncertainty.length,

      executionAllowed: false,

      status: needsClarification
        ? "WAITING_FOR_CLARIFICATION"
        : "PLAN_READY"
    });
  }
}


export function createStrategyRecommender() {
  return new StrategyRecommender();
}


export const strategyRecommender =
  createStrategyRecommender();


export function recommendStrategy(input) {
  return strategyRecommender.recommend(input);
}
