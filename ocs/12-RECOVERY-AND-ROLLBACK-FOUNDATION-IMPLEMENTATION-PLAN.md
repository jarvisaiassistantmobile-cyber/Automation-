JARVIS Recovery and Rollback Foundation Implementation Plan

Document ID: JARVIS-ARCH-012
Version: 1.0.0
Status: Implementation Planning
Architecture: JARVIS Autonomous AI Operating System
Scope: Recovery Manager (M14) and Rollback Manager (M15)

---

1. Purpose

This document defines the implementation foundation for reliable recovery and rollback in JARVIS.

JARVIS must not stop at detecting an error. It must identify the failure, understand its impact, determine whether recovery is safe, obtain required authorization, execute an appropriate recovery action, and verify the resulting state.

When an operation has changed the system into an unwanted state, JARVIS must determine whether a rollback is possible and authorized.

The objective is to prevent:

- Repeated execution of unsafe operations.
- Duplicate actions after timeouts.
- Unverified recovery success.
- Unauthorized rollback.
- Data loss caused by incorrect recovery.
- One task's failure corrupting unrelated parallel tasks.
- Recovery loops that continue without progress.
- Silent loss of the original error or execution evidence.

This document is an implementation plan. It does not claim that the recovery or rollback implementation already exists.

---

2. Architecture Authority

The following documents are authoritative:

- "01-JARVIS-MASTER-VISION.md"
- "02-SYSTEM-BOUNDARIES-AND-DECISIONS.md"
- "03-MODULE-INTERFACES-AND-DATA-CONTRACTS.md"
- "04-SECURITY-PRINCIPLES-AND-PERMISSION-MODEL.md"
- "05-TESTING-AND-QUALITY-STRATEGY.md"
- "09-CENTRAL-ORCHESTRATION-DESIGN.md"
- "10-SHARED-CONTRACT-IMPLEMENTATION-PLAN.md"
- "11-SECURITY-FOUNDATION-IMPLEMENTATION-PLAN.md"

This plan must remain consistent with those documents.

If an implementation decision conflicts with an authoritative contract, the implementation must be corrected or the architecture decision must be explicitly reviewed and documented.

No module may silently redefine another module's responsibilities.

---

3. Canonical Module Responsibilities

3.1 Recovery Manager (M14)

Recovery Manager is responsible for:

1. Receiving failure information.
2. Classifying the failure.
3. Evaluating recovery eligibility.
4. Selecting a permitted recovery strategy.
5. Determining whether retry is safe.
6. Preventing uncontrolled retry loops.
7. Coordinating recovery through the central orchestration flow.
8. Preserving the original failure information.
9. Requesting additional authorization when required.
10. Verifying whether recovery resolved the failure.

Recovery Manager does not independently execute arbitrary tools or bypass Security Manager.

3.2 Rollback Manager (M15)

Rollback Manager is responsible for:

1. Receiving rollback requests.
2. Identifying the relevant checkpoint or recoverable state.
3. Evaluating rollback eligibility.
4. Checking whether rollback is reversible and safe.
5. Confirming authorization.
6. Coordinating rollback execution.
7. Observing the resulting state.
8. Verifying rollback completion.
9. Reporting incomplete or failed rollback.
10. Preserving rollback evidence.

Rollback Manager must not assume that every operation can be reversed.

---

4. Recovery and Rollback Separation

Recovery and rollback are different operations.

Recovery attempts to make a failed mission or task proceed safely.

Examples:

- Retry a safe network request.
- Reinitialize a failed service.
- Rebuild an invalid generated artifact.
- Correct a recoverable configuration issue.
- Select an alternative permitted tool.
- Re-plan a task after a dependency failure.

Rollback attempts to return a changed system to an earlier approved state.

Examples:

- Restore a previous file version.
- Revert an authorized configuration change.
- Restore a known checkpoint.
- Undo a supported reversible operation.

A recovery attempt must not automatically trigger rollback.

A rollback request must not automatically be considered safe merely because a previous state exists.

Both operations require eligibility checks, authorization, execution controls, observation, and verification.

---

5. Failure Classification

Recovery Manager must classify failures before choosing a recovery strategy.

The initial classification model is:

Failure category| Description| Initial handling
INPUT_ERROR| Invalid or incomplete input| Request correction or clarification
CONTRACT_ERROR| Invalid module contract or payload| Reject and report
DEPENDENCY_ERROR| Required dependency unavailable| Check dependency and re-plan
TOOL_ERROR| Tool execution failed| Inspect tool result and eligibility
PERMISSION_ERROR| Required authorization missing| Stop or request approval
SECURITY_ERROR| Security policy violation| Block unsafe operation
TIMEOUT_ERROR| Operation exceeded time limit| Inspect actual state before retry
RESOURCE_ERROR| Required resource unavailable| Evaluate safe resource recovery
STATE_ERROR| Unexpected system state| Observe and reconcile
VERIFICATION_ERROR| Expected result not verified| Inspect evidence and actual state
INTERNAL_ERROR| Unexpected internal failure| Preserve details and enter controlled recovery
CANCELLED| Operation cancelled| Respect cancellation and report state

Classification must not hide the original error.

The original error, failure category, source module, mission ID, task ID, execution ID, timestamp, and available evidence must remain traceable.

---

6. Recovery Eligibility Rules

Before starting recovery, Recovery Manager must evaluate:

1. Is the failure recoverable?
2. Is the actual system state known?
3. Is the operation safe to retry?
4. Is the operation idempotent?
5. Could retry cause duplicate side effects?
6. Does the recovery action require additional permission?
7. Is the required tool available and registered?
8. Are dependencies ready?
9. Is the recovery budget still available?
10. Has the maximum attempt limit been reached?
11. Is the mission cancelled or otherwise terminal?
12. Is there sufficient evidence to make a safe decision?

If the required information is unavailable, Recovery Manager must not invent it.

If safety cannot be established, the operation must stop and report the reason.

---

7. Retry Policy

Retry is allowed only when the operation is considered safe under the applicable contract and security rules.

7.1 Retry requirements

Before retry:

- Re-evaluate the original failure.
- Check the current state.
- Validate the input and contract.
- Re-check permissions.
- Confirm the tool is available.
- Confirm the retry will not create an unsafe duplicate action.
- Check the retry limit.
- Preserve the previous execution evidence.

7.2 Idempotency

An operation is idempotent when repeating it does not create an unintended additional effect.

JARVIS must not assume that an operation is idempotent.

The implementation must use explicit operation metadata or verified contract information.

If idempotency is unknown, the system must inspect the actual state and avoid blind retry.

7.3 Timeout handling

A timeout does not prove that an operation failed.

The operation may have completed even if its response was not received.

Therefore:

1. Mark the attempt as timed out.
2. Inspect the actual system state.
3. Search for available execution evidence.
4. Determine whether the operation completed.
5. Retry only when safe and authorized.

7.4 Retry limits

Retry attempts must be bounded.

The implementation must support:

- Maximum attempts.
- Recovery deadline or time budget.
- Backoff policy where appropriate.
- Duplicate-execution protection.
- Explicit final failure reporting.

The exact numeric limits must be configurable and validated during implementation. They must not be invented as universal constants in this architecture document.

---

8. Recovery Execution Flow

The canonical recovery flow is:

1. Automation Engine or another authorized module reports a failure.
2. Recovery Manager receives the failure information.
3. Recovery Manager validates the failure contract.
4. Recovery Manager classifies the failure.
5. Recovery Manager evaluates the current state.
6. Recovery Manager checks retry and recovery eligibility.
7. Recovery Manager prepares a recovery proposal.
8. Tool Router selects the permitted execution route.
9. Security Manager validates permissions and authorization.
10. Approval is requested if policy requires it.
11. Automation Engine executes the authorized recovery operation.
12. Observer collects execution evidence.
13. Verification Engine evaluates the resulting state.
14. Recovery Manager records the recovery outcome.
15. Mission Commander updates the mission lifecycle state.

Important: Recovery Manager does not directly bypass Tool Router or Security Manager.

Every executable recovery operation must follow the authorized execution path.

---

9. Rollback Foundation

Rollback must be based on an identifiable and valid previous state.

9.1 Checkpoint requirements

A checkpoint should contain sufficient information to identify:

- Checkpoint ID.
- Mission ID.
- Task ID.
- Related execution ID.
- Resource or artifact identity.
- Previous state reference.
- Creation timestamp.
- State version or revision.
- Provenance information.
- Integrity information where supported.
- Rollback eligibility metadata.

A checkpoint reference must not be treated as proof that restoration is possible.

9.2 Rollback eligibility

Before rollback, Rollback Manager must evaluate:

1. Does the checkpoint exist?
2. Does it belong to the relevant operation?
3. Is its integrity valid?
4. Is the target resource identifiable?
5. Is the previous state still usable?
6. Have later operations changed the resource?
7. Could rollback overwrite newer user changes?
8. Is rollback supported by the operation?
9. Is the rollback action authorized?
10. Is the rollback safe under current system conditions?

If any required safety condition cannot be established, rollback must not proceed.

9.3 Rollback authorization

Rollback must follow Security Manager policies.

The system must check:

- User or system authority.
- Resource ownership and scope.
- Permission level.
- Risk classification.
- Approval requirements.
- Current policy.
- Whether the rollback affects unrelated resources.

A rollback must not use recovery as a way to bypass security approval.

---

10. Rollback Execution Flow

The canonical rollback flow is:

1. Rollback Manager receives a rollback request.
2. Validate the request and related identifiers.
3. Identify the checkpoint.
4. Validate checkpoint integrity and provenance.
5. Inspect the current resource state.
6. Evaluate rollback eligibility.
7. Prepare a rollback proposal.
8. Send the proposed operation through Tool Router.
9. Security Manager evaluates authorization and policy.
10. Obtain approval when required.
11. Automation Engine executes the authorized rollback.
12. Observer collects resulting-state evidence.
13. Verification Engine verifies the restored state.
14. Rollback Manager records the outcome.
15. Mission Commander updates the mission lifecycle state.
16. Reporting Engine communicates the result.

Rollback execution must never be reported as successful merely because the execution command returned without an error.

The resulting state must be verified.

---

11. Recovery and Rollback Status Ownership

Each module owns only its own status namespace.

Recovery Manager owns recovery attempt status.

Rollback Manager owns rollback operation status.

Mission Commander owns mission lifecycle status.

Verification Engine owns verification results.

Automation Engine owns execution status.

These statuses must not be silently substituted for one another.

The implementation must preserve the canonical operation statuses defined in the shared contracts:

- ACCEPTED
- PROCESSING
- COMPLETED
- REJECTED
- FAILED
- CANCELLED
- TIMED_OUT

A completed recovery operation does not automatically mean the mission is completed.

A completed rollback execution does not automatically mean rollback verification passed.

---

12. Error and Evidence Preservation

Every recovery or rollback attempt must preserve traceability.

Where available, record:

- Mission ID.
- Task ID.
- Execution ID.
- Recovery attempt ID.
- Rollback operation ID.
- Checkpoint ID.
- Source module.
- Original error.
- Failure classification.
- Proposed action.
- Authorization decision.
- Approval reference.
- Tool execution result.
- Observation evidence.
- Verification result.
- Timestamps.
- Final outcome.

Do not overwrite the original error with a later recovery error.

If recovery itself fails, preserve both:

1. The original failure.
2. The recovery failure.

If rollback fails, preserve:

1. The original operation failure.
2. The rollback attempt details.
3. The rollback failure.
4. The final observed resource state.

Sensitive values and secrets must not be copied into ordinary logs or memory.

---

13. Recovery Loop Protection

JARVIS must prevent endless recovery cycles.

The implementation must include:

- Maximum recovery attempts.
- Maximum nested recovery depth.
- Mission-level recovery budget.
- Duplicate recovery detection.
- Repeated-failure detection.
- State-change checks.
- Recovery progress checks.
- Terminal failure handling.

If repeated attempts produce no meaningful progress, stop automatic recovery and report the failure.

A recovery attempt must not recursively create unlimited recovery attempts.

---

14. Parallel Task Failure Isolation

JARVIS may execute independent tasks in parallel through Agent Coordinator.

A failure in one task must not automatically corrupt or cancel unrelated tasks.

The implementation must:

1. Preserve task-level execution identity.
2. Track each task's recovery state separately.
3. Respect dependency relationships.
4. Isolate task-specific resources.
5. Prevent one task from using another task's permissions.
6. Prevent rollback from affecting unrelated task resources.
7. Coordinate shared-resource conflicts.
8. Propagate failure only when dependencies or mission policy require it.

Parallel recovery must not bypass Security Manager.

Shared-resource rollback requires explicit conflict checks and authorization.

---

15. Memory and Learning Safety

Workflow Memory may store eligible recovery or rollback workflow information only after the applicable success and verification conditions are satisfied.

Before storing any workflow:

- Confirm the operation outcome.
- Confirm required verification.
- Check security eligibility.
- Remove prohibited secrets and sensitive information.
- Preserve provenance.
- Apply retention rules.
- Avoid storing unverified assumptions as successful procedures.

A failed recovery must not be stored as a successful workflow.

A rollback attempt must not be stored as a verified rollback unless verification passed.

Memory must not independently authorize future recovery or rollback operations.

---

16. Integration Dependencies

Recovery and rollback depend on coordinated behavior from other canonical modules.

Module| Integration responsibility
M05 Mission Commander| Mission lifecycle coordination
M06 Task Planner| Re-planning after recoverable failure
M07 Dependency Manager| Dependency readiness and failure impact
M08 Tool Registry| Tool capability and metadata
M09 Tool Router| Authorized execution routing
M10 Security Manager| Permission and authorization checks
M11 Automation Engine| Actual recovery and rollback execution
M12 Observer| Actual state and execution evidence
M13 Verification Engine| Result verification
M14 Recovery Manager| Recovery decision and coordination
M15 Rollback Manager| Rollback decision and coordination
M16 Workflow Memory| Eligible verified workflow storage
M17 Agent Coordinator| Parallel task coordination
M18 Reporting Engine| User-facing outcome reporting

No integration may create a second owner for another module's responsibilities.

---

17. Required Implementation Structure

The following is a proposed structure, subject to the repository architecture and existing code.

src/
  modules/
    recovery-manager/
      recovery-manager.mjs
      failure-classifier.mjs
      recovery-eligibility.mjs
      retry-policy.mjs
      recovery-loop-guard.mjs

    rollback-manager/
      rollback-manager.mjs
      checkpoint-validator.mjs
      rollback-eligibility.mjs
      rollback-policy.mjs

  contracts/
    recovery.contract.mjs
    rollback.contract.mjs
    checkpoint.contract.mjs

  orchestration/
    recovery-coordinator.mjs
    rollback-coordinator.mjs

test/
  recovery-manager.test.mjs
  failure-classifier.test.mjs
  retry-policy.test.mjs
  recovery-loop-guard.test.mjs
  rollback-manager.test.mjs
  checkpoint-validator.test.mjs
  recovery-integration.test.mjs
  rollback-integration.test.mjs

This is a proposed mapping, not a claim that these files already exist.

Before creating files, inspect the actual repository and preserve its existing conventions.

---

18. Testing Strategy

18.1 Unit tests

Recovery Manager:

- Correct failure classification.
- Invalid failure contract rejection.
- Recovery eligibility.
- Safe retry decision.
- Unsafe retry rejection.
- Timeout state inspection.
- Retry limit enforcement.
- Recovery loop prevention.
- Original error preservation.

Rollback Manager:

- Checkpoint identification.
- Invalid checkpoint rejection.
- Checkpoint integrity validation.
- Rollback eligibility.
- Authorization requirement.
- Unsupported rollback rejection.
- Current-state conflict detection.
- Rollback result recording.

18.2 Contract tests

Verify:

- Valid input and output schemas.
- Required identifiers.
- Status namespace consistency.
- Error structure.
- Evidence structure.
- Module ownership boundaries.
- Version compatibility.

18.3 Integration tests

Verify the complete recovery path:

Failure → Recovery Manager → Tool Router → Security Manager → Automation Engine → Observer → Verification Engine → Mission Commander.

Verify the complete rollback path:

Rollback Request → Rollback Manager → Checkpoint Validation → Tool Router → Security Manager → Automation Engine → Observer → Verification Engine → Mission Commander.

18.4 Security tests

Verify:

- Unauthorized recovery is blocked.
- Unauthorized rollback is blocked.
- Approval requirements are enforced.
- Prompt injection cannot override policy.
- Retry cannot bypass permission checks.
- Rollback cannot access unrelated resources.
- Secrets are not leaked into logs or memory.

18.5 Failure and recovery tests

Verify:

- Recovery operation fails.
- Recovery operation times out.
- Tool becomes unavailable.
- Dependency becomes unavailable.
- Verification fails.
- Rollback is unsupported.
- Checkpoint is invalid.
- Rollback partially completes.
- Rollback execution succeeds but verification fails.
- Recovery budget is exhausted.

18.6 Parallel tests

Verify:

- Independent tasks recover independently.
- A failed task does not corrupt unrelated tasks.
- Shared-resource conflicts are detected.
- Parallel rollback is isolated.
- Permission scopes remain task-specific.

18.7 End-to-end tests

The system must demonstrate that it can:

1. Accept a mission.
2. Execute a task.
3. Detect a real or simulated failure.
4. Classify the failure.
5. Select a safe recovery strategy.
6. Pass through authorization.
7. Execute recovery.
8. Observe the actual result.
9. Verify the result.
10. Report the outcome.

A separate end-to-end scenario must demonstrate an authorized rollback and its verification.

---

19. Implementation Order

Implement in controlled stages:

Stage 1 — Shared Contract Readiness

- Confirm shared error and status contracts.
- Confirm execution and evidence identifiers.
- Confirm checkpoint data requirements.
- Add contract validation tests.

Stage 2 — Failure Classification

- Implement failure classifier.
- Add classification tests.
- Preserve original failure details.

Stage 3 — Recovery Eligibility

- Implement recovery eligibility checks.
- Implement retry safety checks.
- Add timeout and idempotency tests.

Stage 4 — Recovery Manager

- Implement recovery coordination.
- Integrate Tool Router and Security Manager.
- Integrate Automation Engine.
- Integrate Observer and Verification Engine.

Stage 5 — Checkpoint Foundation

- Implement checkpoint contract validation.
- Validate provenance and integrity.
- Add invalid-checkpoint tests.

Stage 6 — Rollback Manager

- Implement rollback eligibility.
- Integrate authorization.
- Coordinate execution and verification.

Stage 7 — Integration and Isolation

- Test complete recovery flow.
- Test complete rollback flow.
- Test parallel failure isolation.
- Test shared-resource conflicts.

Stage 8 — Final Quality Gate

- Run unit tests.
- Run contract tests.
- Run integration tests.
- Run security tests.
- Run recovery and rollback tests.
- Run end-to-end tests.
- Review evidence and failure reports.

Do not mark a stage complete until its required checks pass.

---

20. Acceptance Criteria

The foundation is accepted only when:

- Failure classification is deterministic for defined inputs.
- Invalid contracts are rejected.
- Original errors are preserved.
- Retry is bounded and safety-checked.
- Unknown idempotency does not permit blind retry.
- Timeout handling checks actual state.
- Recovery cannot bypass Security Manager.
- Rollback requires a valid checkpoint or supported previous-state reference.
- Rollback cannot bypass authorization.
- Recovery and rollback outcomes are independently verified.
- Parallel task failures are isolated.
- Recovery loops are prevented.
- Sensitive information is protected.
- Evidence is traceable to the relevant mission and execution.
- Integration tests demonstrate the complete execution paths.
- No unverified operation is reported as successful.

---

21. Definition of Done

This implementation plan is complete as a planning document when it is reviewed and saved in the repository.

The actual Recovery Manager and Rollback Manager implementation is complete only when:

1. Required source files exist.
2. Shared contracts are implemented and validated.
3. Unit tests pass.
4. Integration tests pass.
5. Security tests pass.
6. Recovery and rollback end-to-end tests pass.
7. Real execution evidence is available.
8. Failure cases are correctly reported.
9. No unresolved critical integration issue remains.

Document completion must never be confused with runtime implementation completion.

---

22. Next Document

The next planned architecture document is:

"ocs/13-INTEGRATION-TESTING-ARCHITECTURE.md"

It will define how all 18 canonical modules are tested together as one coordinated JARVIS system, with special focus on cross-module communication, shared state, execution routing, permissions, failure propagation, and end-to-end mission verification.

---

End of Document — JARVIS-ARCH-012
