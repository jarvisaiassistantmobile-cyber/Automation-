
/**
 * JARVIS AI BRAIN
 * MODULE: ASSUMPTION DETECTOR TESTS
 *
 * Verifies:
 * 1. Telugu clarification detection.
 * 2. English clarification detection.
 * 3. Mixed-language detection.
 * 4. Correct target detection.
 * 5. Correct recipient detection.
 * 6. Avoidance of unnecessary questions.
 * 7. Duplicate clarification prevention.
 * 8. Invalid input handling.
 * 9. Immutable result structure.
 *
 * No backend calls are made.
 * No Android device actions are executed.
 */

import test from "node:test";
import assert from "node:assert/strict";

import {
  AssumptionDetector,
  AssumptionDetectorError,
  createAssumptionDetector,
  detectAssumptions,
} from "../../src/core/ai-brain/assumption-detector.mjs";


/* -----------------------------------------
   TEST HELPERS
----------------------------------------- */

function analyze(message, language = "UNKNOWN") {
  const detector = createAssumptionDetector();

  return detector.analyze({
    message,
    language,
  });
}


/* -----------------------------------------
   TELUGU TESTS
----------------------------------------- */

test(
  "Telugu: generic message request asks only for recipient",
  () => {
    const result = analyze(
      "మెసేజ్ పంపు",
      "TELUGU"
    );

    assert.equal(result.analyzed, true);
    assert.equal(result.clarificationRequired, true);
    assert.equal(result.count, 1);

    assert.equal(
      result.assumptions[0].id,
      "MISSING_RECIPIENT"
    );

    assert.equal(
      result.assumptions[0].question,
      "దీన్ని ఎవరికి పంపాలి?"
    );
  }
);


test(
  "Telugu: message request with recipient needs no recipient clarification",
  () => {
    const result = analyze(
      "అమ్మకు మెసేజ్ పంపు",
      "TELUGU"
    );

    assert.equal(
      result.assumptions.some(
        item => item.id === "MISSING_RECIPIENT"
      ),
      false
    );
  }
);


test(
  "Telugu: WhatsApp target is recognized",
  () => {
    const result = analyze(
      "వాట్సాప్ ఓపెన్ చేయి",
      "TELUGU"
    );

    assert.equal(
      result.assumptions.some(
        item => item.id === "MISSING_TARGET"
      ),
      false
    );
  }
);


test(
  "Telugu: generic open command asks for target",
  () => {
    const result = analyze(
      "ఓపెన్ చేయి",
      "TELUGU"
    );

    assert.equal(result.clarificationRequired, true);

    assert.equal(
      result.assumptions[0].id,
      "MISSING_TARGET"
    );

    assert.equal(
      result.assumptions[0].question,
      "ఏ యాప్, ఫైల్ లేదా అంశం గురించి చెబుతున్నావు?"
    );
  }
);


test(
  "Telugu: Wi-Fi target is recognized",
  () => {
    const result = analyze(
      "వైఫై ఆన్ చేయి",
      "TELUGU"
    );

    assert.equal(
      result.assumptions.some(
        item => item.id === "MISSING_DEVICE_TARGET"
      ),
      false
    );
  }
);


/* -----------------------------------------
   ENGLISH TESTS
----------------------------------------- */

test(
  "English: send message asks for recipient",
  () => {
    const result = analyze(
      "Send a message",
      "ENGLISH"
    );

    assert.equal(result.clarificationRequired, true);
    assert.equal(result.count, 1);

    assert.equal(
      result.assumptions[0].id,
      "MISSING_RECIPIENT"
    );

    assert.equal(
      result.assumptions[0].question,
      "Who should receive it?"
    );
  }
);


test(
  "English: message with recipient needs no recipient clarification",
  () => {
    const result = analyze(
      "Send a message to mom",
      "ENGLISH"
    );

    assert.equal(
      result.assumptions.some(
        item => item.id === "MISSING_RECIPIENT"
      ),
      false
    );
  }
);


test(
  "English: generic Open command asks for target",
  () => {
    const result = analyze(
      "Open",
      "ENGLISH"
    );

    assert.equal(result.clarificationRequired, true);

    assert.equal(
      result.assumptions[0].id,
      "MISSING_TARGET"
    );
  }
);


test(
  "English: Open WhatsApp recognizes the target",
  () => {
    const result = analyze(
      "Open WhatsApp",
      "ENGLISH"
    );

    assert.equal(
      result.assumptions.some(
        item => item.id === "MISSING_TARGET"
      ),
      false
    );
  }
);


test(
  "English: Turn on without a setting asks for target",
  () => {
    const result = analyze(
      "Turn on",
      "ENGLISH"
    );

    assert.equal(
      result.assumptions[0].id,
      "MISSING_DEVICE_TARGET"
    );
  }
);


test(
  "English: Turn on Wi-Fi recognizes the setting",
  () => {
    const result = analyze(
      "Turn on Wi-Fi",
      "ENGLISH"
    );

    assert.equal(
      result.assumptions.some(
        item => item.id === "MISSING_DEVICE_TARGET"
      ),
      false
    );
  }
);


/* -----------------------------------------
   MIXED LANGUAGE TESTS
----------------------------------------- */

test(
  "Mixed language: WhatsApp ఓపెన్ చేయి recognizes target",
  () => {
    const result = analyze(
      "WhatsApp ఓపెన్ చేయి",
      "MIXED_TE_EN"
    );

    assert.equal(
      result.assumptions.some(
        item => item.id === "MISSING_TARGET"
      ),
      false
    );
  }
);


test(
  "Mixed language: generic message పంపు asks for recipient",
  () => {
    const result = analyze(
      "Please మెసేజ్ పంపు",
      "MIXED_TE_EN"
    );

    assert.equal(result.count, 1);

    assert.equal(
      result.assumptions[0].id,
      "MISSING_RECIPIENT"
    );
  }
);


/* -----------------------------------------
   CLARIFICATION AND DUPLICATE TESTS
----------------------------------------- */

test(
  "Detector does not create duplicate clarification IDs",
  () => {
    const result = analyze(
      "Send message",
      "ENGLISH"
    );

    const ids = result.assumptions.map(
      item => item.id
    );

    assert.equal(
      ids.length,
      new Set(ids).size
    );
  }
);


test(
  "Detector returns no clarification for a normal question",
  () => {
    const result = analyze(
      "What is artificial intelligence?",
      "ENGLISH"
    );

    assert.equal(result.analyzed, true);
    assert.equal(result.clarificationRequired, false);
    assert.equal(result.count, 0);
    assert.deepEqual(result.assumptions, []);
  }
);


test(
  "Detector preserves confirmation safety",
  () => {
    const result = analyze(
      "Send a message",
      "ENGLISH"
    );

    const assumption = result.assumptions[0];

    assert.equal(
      assumption.requiresConfirmation,
      true
    );

    assert.equal(
      assumption.confirmed,
      false
    );
  }
);


/* -----------------------------------------
   INPUT VALIDATION TESTS
----------------------------------------- */

test(
  "Detector rejects null input",
  () => {
    const detector = new AssumptionDetector();

    assert.throws(
      () => detector.analyze(null),
      error => {
        assert.ok(
          error instanceof AssumptionDetectorError
        );

        assert.equal(
          error.code,
          "INVALID_INPUT"
        );

        return true;
      }
    );
  }
);


test(
  "Detector rejects array input",
  () => {
    const detector = new AssumptionDetector();

    assert.throws(
      () => detector.analyze([]),
      error =>
        error instanceof AssumptionDetectorError &&
        error.code === "INVALID_INPUT"
    );
  }
);


test(
  "Detector rejects empty message",
  () => {
    const detector = new AssumptionDetector();

    assert.throws(
      () => detector.analyze({
        message: "   ",
      }),
      error =>
        error instanceof AssumptionDetectorError &&
        error.code === "EMPTY_MESSAGE"
    );
  }
);


test(
  "Detector rejects non-string message",
  () => {
    const detector = new AssumptionDetector();

    assert.throws(
      () => detector.analyze({
        message: 123,
      }),
      error =>
        error instanceof AssumptionDetectorError &&
        error.code === "EMPTY_MESSAGE"
    );
  }
);


/* -----------------------------------------
   PUBLIC API TESTS
----------------------------------------- */

test(
  "Public detectAssumptions function works",
  () => {
    const result = detectAssumptions({
      message: "మెసేజ్ పంపు",
      language: "TELUGU",
    });

    assert.equal(result.analyzed, true);

    assert.equal(
      result.assumptions[0].id,
      "MISSING_RECIPIENT"
    );
  }
);


test(
  "Factory creates an independent detector",
  () => {
    const first = createAssumptionDetector();
    const second = createAssumptionDetector();

    assert.ok(first instanceof AssumptionDetector);
    assert.ok(second instanceof AssumptionDetector);

    assert.notEqual(first, second);
  }
);


/* -----------------------------------------
   IMMUTABILITY TESTS
----------------------------------------- */

test(
  "Detector result and assumptions are frozen",
  () => {
    const result = analyze(
      "Send a message",
      "ENGLISH"
    );

    assert.equal(Object.isFrozen(result), true);

    assert.equal(
      Object.isFrozen(result.assumptions),
      true
    );

    assert.equal(
      Object.isFrozen(result.assumptions[0]),
      true
    );
  }
);
