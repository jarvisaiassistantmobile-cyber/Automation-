
/**
 * JARVIS AI BRAIN
 * MODULE: STRATEGY RECOMMENDER TESTS
 *
 * Tests:
 * 1. Strategy selection for supported intents.
 * 2. Required module selection.
 * 3. Execution plan generation.
 * 4. Clarification-first behavior.
 * 5. Approval requirements.
 * 6. Uncertainty handling.
 * 7. Assumption handling.
 * 8. Invalid input handling.
 * 9. Public API and factory.
 * 10. Execution safety.
 *
 * No backend calls.
 * No Android actions.
 * No real-world execution.
 */

import test from "node:test";
import assert from "node:assert/strict";

import {
  StrategyRecommender,
  StrategyRecommenderError,
  createStrategyRecommender,
  recommendStrategy,
} from "../../src/core/ai-brain/strategy-recommender.mjs";


/* -----------------------------------------
   TEST HELPERS
----------------------------------------- */

function createIntent(type, overrides = {}) {
  return {
    type,
    goal: "Test JARVIS task",
    ...overrides,
  };
}

function recommend(type, options = {}) {
  const detector = createStrategyRecommender();

  return detector.recommend({
    intent: createIntent(type, options.intentOverrides),
    assumptions: options.assumptions,
    uncertainty: options.uncertainty,
  });
}


/* -----------------------------------------
   BASIC STRATEGY TESTS
----------------------------------------- */

test(
  "QUESTION selects answer query strategy",
  () => {
    const result = recommend("QUESTION");

    assert.equal(result.recommended, true);
    assert.equal(result.intentType, "QUESTION");
    assert.equal(result.strategy, "ANSWER_QUERY");
    assert.equal(result.status, "PLAN_READY");
  }
);


test(
  "INFORMATION_REQUEST selects research strategy",
  () => {
    const result = recommend("INFORMATION_REQUEST");

    assert.equal(
      result.strategy,
      "RESEARCH_AND_ANSWER"
    );

    assert.ok(
      result.requiredModules.includes(
        "INFORMATION_RETRIEVAL"
      )
    );
  }
);


test(
  "COMMAND selects controlled command strategy",
  () => {
    const result = recommend("COMMAND");

    assert.equal(
      result.strategy,
      "CONTROLLED_COMMAND"
    );

    assert.ok(
      result.requiredModules.includes(
        "PERMISSION_MANAGER"
      )
    );
  }
);


test(
  "CREATION_REQUEST selects AI creation strategy",
  () => {
    const result = recommend("CREATION_REQUEST");

    assert.equal(
      result.strategy,
      "AI_CREATION_PIPELINE"
    );

    assert.ok(
      result.requiredModules.includes("AI_BUILDER")
    );

    assert.ok(
      result.requiredModules.includes("VALIDATION_ENGINE")
    );
  }
);


test(
  "AUTOMATION_REQUEST selects automation creation strategy",
  () => {
    const result = recommend("AUTOMATION_REQUEST");

    assert.equal(
      result.strategy,
      "AUTOMATION_CREATION_PIPELINE"
    );

    assert.ok(
      result.requiredModules.includes("WORKFLOW_PLANNER")
    );

    assert.ok(
      result.requiredModules.includes("AUTOMATION_BUILDER")
    );
  }
);


test(
  "DEVICE_CONTROL selects Android device strategy",
  () => {
    const result = recommend("DEVICE_CONTROL");

    assert.equal(
      result.strategy,
      "ANDROID_DEVICE_CONTROL"
    );

    assert.ok(
      result.requiredModules.includes(
        "ANDROID_ACTION_DISPATCHER"
      )
    );

    assert.ok(
      result.requiredModules.includes(
        "PERMISSION_MANAGER"
      )
    );
  }
);


test(
  "TROUBLESHOOTING selects diagnostic repair strategy",
  () => {
    const result = recommend("TROUBLESHOOTING");

    assert.equal(
      result.strategy,
      "DIAGNOSTIC_AND_REPAIR"
    );

    assert.ok(
      result.requiredModules.includes(
        "ROOT_CAUSE_ANALYZER"
      )
    );

    assert.ok(
      result.requiredModules.includes(
        "RECOVERY_MANAGER"
      )
    );
  }
);


test(
  "MULTI_STEP_GOAL selects orchestration strategy",
  () => {
    const result = recommend("MULTI_STEP_GOAL");

    assert.equal(
      result.strategy,
      "MULTI_STEP_ORCHESTRATION"
    );

    assert.ok(
      result.requiredModules.includes(
        "CENTRAL_ORCHESTRATOR"
      )
    );

    assert.ok(
      result.requiredModules.includes(
        "DEPENDENCY_ANALYZER"
      )
    );
  }
);


/* -----------------------------------------
   EXECUTION PLAN TESTS
----------------------------------------- */

test(
  "Strategy creates an ordered execution plan",
  () => {
    const result = recommend("QUESTION");

    assert.ok(
      Array.isArray(result.executionPlan)
    );

    assert.ok(
      result.executionPlan.length > 0
    );

    result.executionPlan.forEach(
      (step, index) => {
        assert.equal(step.step, index + 1);

        assert.equal(
          typeof step.description,
          "string"
        );

        assert.ok(
          step.description.length > 0
        );
      }
    );
  }
);


test(
  "Required modules are returned as an array",
  () => {
    const result = recommend("AUTOMATION_REQUEST");

    assert.ok(
      Array.isArray(result.requiredModules)
    );

    assert.ok(
      result.requiredModules.length > 0
    );

    assert.equal(
      Object.isFrozen(result.requiredModules),
      true
    );
  }
);


/* -----------------------------------------
   CLARIFICATION TESTS
----------------------------------------- */

test(
  "UNKNOWN intent selects clarification first strategy",
  () => {
    const result = recommend("UNKNOWN");

    assert.equal(
      result.strategy,
      "CLARIFICATION_FIRST"
    );

    assert.equal(
      result.clarificationRequired,
      false
    );
  }
);


test(
  "UNKNOWN intent with uncertainty requires clarification",
  () => {
    const result = recommend("UNKNOWN", {
      uncertainty: [
        "The user's goal is unclear.",
      ],
    });

    assert.equal(
      result.clarificationRequired,
      true
    );

    assert.equal(
      result.status,
      "WAITING_FOR_CLARIFICATION"
    );
  }
);


test(
  "Intent clarification flag forces clarification strategy",
  () => {
    const result = recommend("COMMAND", {
      intentOverrides: {
        clarificationRequired: true,
      },
    });

    assert.equal(
      result.strategy,
      "CLARIFICATION_FIRST"
    );

    assert.equal(
      result.clarificationRequired,
      true
    );

    assert.equal(
      result.status,
      "WAITING_FOR_CLARIFICATION"
    );
  }
);


test(
  "Unconfirmed assumption requiring confirmation blocks plan readiness",
  () => {
    const result = recommend("COMMAND", {
      assumptions: [
        {
          id: "MISSING_RECIPIENT",
          confirmed: false,
          requiresConfirmation: true,
        },
      ],
    });

    assert.equal(
      result.clarificationRequired,
      true
    );

    assert.equal(
      result.status,
      "WAITING_FOR_CLARIFICATION"
    );
  }
);


test(
  "Unconfirmed assumption adds a resolution step",
  () => {
    const result = recommend("QUESTION", {
      assumptions: [
        {
          id: "UNCERTAIN_DETAIL",
          confirmed: false,
        },
      ],
    });

    assert.equal(
      result.executionPlan[0].description,
      "Resolve unconfirmed assumptions with the user."
    );

    assert.equal(
      result.assumptionsCount,
      1
    );
  }
);


test(
  "Assumption Detector result object is accepted",
  () => {
    const result = recommend("COMMAND", {
      assumptions: {
        analyzed: true,
        assumptions: [
          {
            id: "MISSING_TARGET",
            confirmed: false,
            requiresConfirmation: true,
          },
        ],
      },
    });

    assert.equal(
      result.clarificationRequired,
      true
    );
  }
);


/* -----------------------------------------
   APPROVAL AND SAFETY TESTS
----------------------------------------- */

test(
  "COMMAND requires approval",
  () => {
    const result = recommend("COMMAND");

    assert.equal(
      result.approvalRequired,
      true
    );
  }
);


test(
  "AUTOMATION_REQUEST requires approval",
  () => {
    const result = recommend("AUTOMATION_REQUEST");

    assert.equal(
      result.approvalRequired,
      true
    );
  }
);


test(
  "DEVICE_CONTROL requires approval",
  () => {
    const result = recommend("DEVICE_CONTROL");

    assert.equal(
      result.approvalRequired,
      true
    );
  }
);


test(
  "QUESTION does not require approval",
  () => {
    const result = recommend("QUESTION");

    assert.equal(
      result.approvalRequired,
      false
    );
  }
);


test(
  "Strategy recommender never authorizes execution",
  () => {
    const types = [
      "QUESTION",
      "COMMAND",
      "CREATION_REQUEST",
      "AUTOMATION_REQUEST",
      "DEVICE_CONTROL",
      "TROUBLESHOOTING",
      "MULTI_STEP_GOAL",
      "UNKNOWN",
    ];

    for (const type of types) {
      const result = recommend(type);

      assert.equal(
        result.executionAllowed,
        false,
        `${type} must never execute directly`
      );
    }
  }
);


/* -----------------------------------------
   RISK TESTS
----------------------------------------- */

test(
  "Device control is classified as high risk",
  () => {
    const result = recommend("DEVICE_CONTROL");

    assert.equal(result.risk, "HIGH");
  }
);


test(
  "Automation is classified as high risk",
  () => {
    const result = recommend("AUTOMATION_REQUEST");

    assert.equal(result.risk, "HIGH");
  }
);


test(
  "Question is classified as low risk",
  () => {
    const result = recommend("QUESTION");

    assert.equal(result.risk, "LOW");
  }
);


/* -----------------------------------------
   INPUT VALIDATION TESTS
----------------------------------------- */

test(
  "Rejects null input",
  () => {
    const detector = new StrategyRecommender();

    assert.throws(
      () => detector.recommend(null),
      error =>
        error instanceof StrategyRecommenderError &&
        error.code === "INVALID_INPUT"
    );
  }
);


test(
  "Rejects missing intent",
  () => {
    const detector = new StrategyRecommender();

    assert.throws(
      () => detector.recommend({}),
      error =>
        error instanceof StrategyRecommenderError &&
        error.code === "INVALID_INTENT"
    );
  }
);


test(
  "Rejects unsupported intent type",
  () => {
    const detector = new StrategyRecommender();

    assert.throws(
      () => detector.recommend({
        intent: {
          type: "NOT_A_REAL_INTENT",
          goal: "Test",
        },
      }),
      error =>
        error instanceof StrategyRecommenderError &&
        error.code === "UNSUPPORTED_INTENT"
    );
  }
);


test(
  "Rejects missing goal",
  () => {
    const detector = new StrategyRecommender();

    assert.throws(
      () => detector.recommend({
        intent: {
          type: "QUESTION",
          goal: " ",
        },
      }),
      error =>
        error instanceof StrategyRecommenderError &&
        error.code === "MISSING_GOAL"
    );
  }
);


test(
  "Rejects invalid assumptions",
  () => {
    const detector = new StrategyRecommender();

    assert.throws(
      () => detector.recommend({
        intent: {
          type: "QUESTION",
          goal: "Test",
        },
        assumptions: "invalid",
      }),
      error =>
        error instanceof StrategyRecommenderError &&
        error.code === "INVALID_ASSUMPTIONS"
    );
  }
);


test(
  "Rejects invalid uncertainty",
  () => {
    const detector = new StrategyRecommender();

    assert.throws(
      () => detector.recommend({
        intent: {
          type: "QUESTION",
          goal: "Test",
        },
        uncertainty: "invalid",
      }),
      error =>
        error instanceof StrategyRecommenderError &&
        error.code === "INVALID_UNCERTAINTY"
    );
  }
);


/* -----------------------------------------
   PUBLIC API TESTS
----------------------------------------- */

test(
  "Factory creates a StrategyRecommender instance",
  () => {
    const detector = createStrategyRecommender();

    assert.ok(
      detector instanceof StrategyRecommender
    );
  }
);


test(
  "Public recommendStrategy function works",
  () => {
    const result = recommendStrategy({
      intent: {
        type: "QUESTION",
        goal: "Explain artificial intelligence",
      },
    });

    assert.equal(
      result.strategy,
      "ANSWER_QUERY"
    );

    assert.equal(
      result.recommended,
      true
    );
  }
);


/* -----------------------------------------
   IMMUTABILITY TESTS
----------------------------------------- */

test(
  "Execution plan and steps are frozen",
  () => {
    const result = recommend("QUESTION");

    assert.equal(
      Object.isFrozen(result),
      true
    );

    assert.equal(
      Object.isFrozen(result.executionPlan),
      true
    );

    assert.equal(
      Object.isFrozen(result.executionPlan[0]),
      true
    );
  }
);
