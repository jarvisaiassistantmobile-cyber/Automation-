JARVIS Error Handling and Observability Architecture

Document ID: JARVIS-ARCH-016
Version: 1.0.0
Status: Architecture Specification
Repository: Automation-
Folder: "ocs/"
Applies to: All 18 Canonical Runtime Modules

---

1. Purpose

This document defines the system-wide Error Handling and Observability Architecture for JARVIS.

Its purpose is to ensure that:

- Every failure is detectable.
- Every error has a traceable origin.
- Errors are propagated without losing important context.
- Module failures do not silently become mission success.
- Execution activities can be inspected.
- Evidence is connected to the correct mission, task, and execution.
- Recovery and rollback receive reliable failure information.
- The Reporting Engine communicates accurate outcomes.
- Debugging does not compromise security or expose secrets.

This document defines architecture requirements. It does not claim that the implementation already exists.

2. Architectural Principles

JARVIS MUST follow these principles:

1. No Silent Failure: A failed operation must never disappear without an observable outcome.
2. Preserve Original Error: Wrapping or propagating an error must not destroy its original identity and cause.
3. Traceability: Every mission-related operation must be traceable through correlation identifiers.
4. Evidence-Based Reporting: Reports must be based on actual execution and verification evidence.
5. Failure Is Not Success: An execution result cannot be treated as successful merely because a tool returned without an exception.
6. Security First: Logs and diagnostic data must not expose credentials, secrets, or protected user information.
7. Single Ownership: Each module remains responsible for its own authoritative state.
8. Controlled Recovery: Error handling must not bypass the Security Manager.
9. Bounded Diagnostics: Logging and tracing must not create uncontrolled storage or resource consumption.
10. Observable Integration: Cross-module failures must be detectable through shared identifiers and contracts.

3. Error Model

Every structured error SHOULD contain the following fields:

- "error_id"
- "error_code"
- "error_category"
- "message"
- "source_module"
- "mission_id"
- "task_id"
- "execution_id"
- "correlation_id"
- "caused_by"
- "retryable"
- "severity"
- "timestamp"
- "safe_context"

Optional fields may include:

- "tool_id"
- "operation_id"
- "attempt_number"
- "approval_id"
- "checkpoint_id"
- "evidence_id"

Sensitive values MUST NOT be placed in error messages or diagnostic context.

4. Error Categories

JARVIS SHOULD classify errors into the following categories:

4.1 Input Errors

Examples:

- Empty input.
- Invalid input format.
- Unsupported input.
- Malformed structured request.

Primary responsibility: Input Interface and Language Processor.

4.2 Clarification Errors

Examples:

- Required information is missing.
- Conflicting user instructions.
- Invalid clarification response.

Primary responsibility: Clarification Engine.

4.3 Planning Errors

Examples:

- Invalid task decomposition.
- Missing task dependency.
- Dependency cycle.
- Unresolvable task plan.

Primary responsibility: AI Brain, Task Planner, and Dependency Manager according to their contracts.

4.4 Registry and Routing Errors

Examples:

- Tool not registered.
- Tool unavailable.
- Tool capability mismatch.
- Invalid routing request.

Primary responsibility: Tool Registry and Tool Router.

4.5 Security Errors

Examples:

- Permission denied.
- Approval required.
- Approval rejected.
- Invalid authorization.
- Policy violation.
- Unsafe operation.

Primary responsibility: Security Manager.

Security failures MUST NOT be automatically bypassed through retry or recovery.

4.6 Execution Errors

Examples:

- Tool execution failure.
- Android action failure.
- External service failure.
- Timeout.
- Partial execution.

Primary responsibility: Automation Engine.

4.7 Observation and Verification Errors

Examples:

- Missing execution evidence.
- Observation failure.
- Verification unavailable.
- Expected state not achieved.
- Conflicting verification evidence.

Primary responsibility: Observer and Verification Engine.

4.8 Recovery and Rollback Errors

Examples:

- Recovery strategy unavailable.
- Retry limit exceeded.
- Checkpoint unavailable.
- Rollback rejected.
- Rollback verification failed.

Primary responsibility: Recovery Manager and Rollback Manager.

4.9 Memory Errors

Examples:

- Memory storage failure.
- Invalid workflow record.
- Provenance validation failure.
- Memory retrieval failure.

Primary responsibility: Workflow Memory.

4.10 Coordination and Reporting Errors

Examples:

- Coordination failure.
- Conflicting task outcomes.
- Missing report data.
- Report generation failure.

Primary responsibility: Agent Coordinator and Reporting Engine.

5. Severity Classification

JARVIS SHOULD support these severity levels:

- "DEBUG"
- "INFO"
- "WARNING"
- "ERROR"
- "CRITICAL"

Severity describes operational importance. It MUST NOT replace mission, task, execution, or verification status.

Examples:

- Missing optional diagnostic information: WARNING.
- A task execution failure: ERROR.
- A security boundary failure affecting system integrity: CRITICAL.

Severity classification must be consistent and documented.

6. Error Propagation Rules

1. Modules MUST return or propagate structured outcomes according to their contracts.
2. A module MUST NOT silently convert a failure into success.
3. Original error information MUST remain available when an error is wrapped.
4. The receiving module MUST validate the error structure.
5. Errors MUST preserve relevant mission and task identifiers.
6. Errors MUST NOT be converted into unrelated categories merely to avoid reporting failure.
7. A module MUST NOT modify another module's authoritative state directly.
8. Unexpected errors MUST be captured and reported through the appropriate system boundary.
9. User-facing messages SHOULD be understandable and must not expose internal secrets.
10. Diagnostic details and user-facing explanations MUST be separated.

7. Correlation and Traceability

JARVIS MUST use identifiers to connect related operations.

7.1 Required Identifiers

- "mission_id": Identifies the overall mission.
- "task_id": Identifies an individual task.
- "execution_id": Identifies an execution attempt or execution instance according to the execution contract.
- "correlation_id": Connects related events across modules.
- "error_id": Identifies a specific error occurrence.

7.2 Trace Rules

- Correlation identifiers MUST be preserved across module boundaries.
- Child tasks MUST retain their parent mission relationship.
- Parallel tasks MUST have distinguishable task and execution identifiers.
- Retry attempts MUST be distinguishable.
- Recovery and rollback activities MUST remain linked to the original failure.
- Missing identifiers MUST be handled explicitly rather than silently fabricated by unrelated modules.

8. Event Observability

JARVIS SHOULD produce structured events for important lifecycle transitions.

Examples:

- "mission.accepted"
- "mission.started"
- "mission.completed"
- "mission.failed"
- "task.created"
- "task.started"
- "task.completed"
- "task.failed"
- "tool.selected"
- "tool.execution.started"
- "tool.execution.completed"
- "tool.execution.failed"
- "security.authorization.requested"
- "security.authorization.granted"
- "security.authorization.denied"
- "verification.started"
- "verification.passed"
- "verification.failed"
- "recovery.started"
- "recovery.completed"
- "rollback.started"
- "rollback.completed"
- "rollback.failed"
- "report.generated"

These are proposed event names. Their final schemas must be defined in shared contracts.

Event emission MUST NOT itself authorize an operation.

9. Logging Architecture

JARVIS SHOULD support structured logging.

A log record SHOULD contain:

- Timestamp.
- Severity.
- Event name.
- Source module.
- Mission identifier when applicable.
- Task identifier when applicable.
- Execution identifier when applicable.
- Correlation identifier.
- Error identifier when applicable.
- Safe diagnostic context.

9.1 Logging Rules

- Logs MUST be structured and machine-readable.
- Logs MUST NOT contain raw API keys, passwords, access tokens, or private credentials.
- Sensitive user data MUST be minimized or redacted.
- Logging failure MUST NOT silently change a successful operation into a failed operation unless the applicable reliability policy explicitly requires it.
- Critical security audit requirements MUST have their own defined failure policy.
- Logs MUST have retention and storage limits.
- Debug logging MUST be controllable.
- Production logging SHOULD avoid unnecessary sensitive information.

10. Execution Observability

The system MUST make it possible to inspect the lifecycle of an execution.

The observable execution flow is:

1. Mission accepted.
2. Tasks planned.
3. Dependencies validated.
4. Tool selected.
5. Security authorization checked.
6. Approval obtained when required.
7. Execution started.
8. Execution result received.
9. Observation performed.
10. Verification performed.
11. Recovery or rollback initiated when required.
12. Final result reported.

Every stage MUST preserve the relevant identifiers and status information.

An execution result MUST NOT be treated as a verified mission result without the required verification.

11. Evidence Correlation

Evidence MUST be linked to the activity it supports.

Evidence records SHOULD include:

- "evidence_id"
- "mission_id"
- "task_id"
- "execution_id"
- "correlation_id"
- "source_module"
- "evidence_type"
- "observed_at"
- "result"
- "integrity_metadata"

Rules:

1. Evidence MUST have a traceable source.
2. Evidence MUST be associated with the correct operation.
3. Evidence MUST NOT be invented to fill missing information.
4. Conflicting evidence MUST be represented as a conflict.
5. Verification MUST evaluate evidence against the expected result.
6. Evidence MUST respect privacy and security restrictions.
7. A report MUST distinguish verified facts from unverified observations.

12. Module Responsibilities

M01 Input Interface

- Capture input errors.
- Preserve input correlation.
- Report input processing failures.

M02 Language Processor

- Report language-processing failures.
- Preserve original input references where permitted.
- Avoid losing relevant error context during normalization.

M03 Clarification Engine

- Report invalid or incomplete clarification states.
- Distinguish clarification requirements from system failures.

M04 AI Brain

- Report reasoning or planning request failures.
- Avoid presenting uncertain output as verified execution.

M05 Mission Commander

- Maintain mission lifecycle observability.
- Connect mission-level errors to task and execution outcomes.
- Avoid declaring success while required tasks remain unresolved.

M06 Task Planner

- Report invalid plans and task decomposition failures.
- Preserve task-level context.

M07 Dependency Manager

- Report dependency conflicts and cycles.
- Make blocked tasks observable.

M08 Tool Registry

- Report registration and capability validation failures.
- Distinguish unavailable tools from failed executions.

M09 Tool Router

- Report routing failures.
- Preserve tool-selection and routing context.

M10 Security Manager

- Report authorization and policy decisions.
- Preserve security audit information.
- Never expose secrets in diagnostic records.

M11 Automation Engine

- Report execution outcomes.
- Distinguish success, failure, timeout, and partial execution.

M12 Observer

- Report observation failures.
- Preserve actual observed state and its source.

M13 Verification Engine

- Report verification outcomes.
- Distinguish passed, failed, and inconclusive verification.

M14 Recovery Manager

- Report recovery decisions and outcomes.
- Preserve the original error.
- Re-enter the authorized execution path.

M15 Rollback Manager

- Report rollback decisions and outcomes.
- Preserve checkpoint and rollback evidence.
- Verify the resulting state.

M16 Workflow Memory

- Report storage and retrieval failures.
- Preserve provenance and eligibility information.
- Avoid storing prohibited secrets.

M17 Agent Coordinator

- Report coordination and parallel execution failures.
- Preserve individual task outcomes.
- Avoid hiding partial failures.

M18 Reporting Engine

- Report report-generation failures.
- Distinguish verified results from unverified information.
- Never fabricate missing evidence.

13. Retry and Recovery Observability

Every retry or recovery attempt SHOULD record:

- Original error identifier.
- Attempt number.
- Recovery strategy.
- Relevant task and execution identifiers.
- Authorization outcome.
- Result of the attempt.

Rules:

1. Retry MUST NOT be automatic for unsafe or non-idempotent operations.
2. Retry MUST respect configured limits.
3. Retry MUST revalidate relevant parameters and authorization.
4. Timeouts MUST NOT automatically imply that an operation did not happen.
5. Actual state SHOULD be inspected before retrying uncertain operations.
6. Recovery MUST preserve the original failure.
7. Recovery MUST NOT bypass the Tool Router or Security Manager.

14. Rollback Observability

Rollback operations MUST be independently observable.

The system SHOULD record:

- Original failure.
- Checkpoint reference.
- Rollback request.
- Authorization decision.
- Rollback execution result.
- Post-rollback observation.
- Rollback verification result.

Rollback execution success MUST NOT automatically mean that the original state was restored.

Rollback requires evidence-based verification.

15. Parallel Execution Observability

Parallel tasks MUST be individually traceable.

The system SHOULD record:

- Parent mission identifier.
- Individual task identifiers.
- Execution identifiers.
- Resource or scope references.
- Start and completion events.
- Individual outcomes.
- Coordination failures.
- Final aggregation result.

A successful parallel task MUST NOT hide another task's failure.

The Agent Coordinator MUST preserve partial results and unresolved outcomes.

16. Diagnostic and Health Monitoring

JARVIS SHOULD support diagnostics for:

- Module availability.
- Module initialization.
- Contract validation.
- Tool availability.
- External service connectivity.
- Queue or event processing.
- Storage availability.
- Resource limits.
- Execution timeouts.
- Repeated failure patterns.

Diagnostics MUST be read-only unless a separately authorized action is requested.

A health check MUST NOT claim that a module is operational merely because it is registered.

17. Reporting Requirements

The Reporting Engine SHOULD produce reports containing:

- Mission outcome.
- Task outcomes.
- Failed operations.
- Verification outcomes.
- Recovery attempts.
- Rollback outcomes.
- Relevant evidence references.
- Outstanding issues.
- Safe user-facing explanation.

Reports MUST distinguish:

- Completed and verified.
- Completed but not verified.
- Failed.
- Partially completed.
- Blocked.
- Cancelled.
- Timed out.
- Unknown or inconclusive.

The final report MUST NOT hide unresolved failures.

18. Resource and Retention Controls

Observability must operate within defined resource limits.

The implementation MUST define:

- Log retention.
- Event retention.
- Evidence retention.
- Maximum diagnostic payload size.
- Log rotation or equivalent storage management.
- Redaction rules.
- Access controls.
- Storage failure behavior.
- Cleanup policy.

Critical evidence MUST NOT be removed merely because ordinary diagnostic logs are being rotated.

Retention MUST comply with applicable privacy and security requirements.

19. Integration Requirements

The observability architecture MUST integrate with:

- Shared Contracts.
- Central Orchestration.
- Security Foundation.
- Recovery Foundation.
- Rollback Foundation.
- Integration Testing Architecture.
- Quality Gates and Acceptance Criteria.

All module boundaries MUST use compatible identifiers, status definitions, and error structures.

No module may introduce an incompatible private error format without an explicit contract decision.

20. Required Test Strategy

The implementation MUST include tests for:

20.1 Error Contract Tests

- Required fields.
- Invalid error structures.
- Error category validation.
- Original error preservation.
- Safe diagnostic context.

20.2 Propagation Tests

- Error propagation across modules.
- Correlation identifier preservation.
- No silent failure conversion.
- Correct ownership of status changes.

20.3 Logging Tests

- Structured output.
- Secret redaction.
- Retention behavior.
- Storage failure handling.

20.4 Observability Tests

- Event emission.
- Event correlation.
- Parallel task traceability.
- Execution lifecycle traceability.
- Evidence linkage.

20.5 Recovery Tests

- Original error preservation.
- Retry limits.
- Timeout handling.
- Authorization revalidation.
- Recovery failure reporting.

20.6 Rollback Tests

- Checkpoint traceability.
- Authorization enforcement.
- Post-rollback observation.
- Rollback verification failure reporting.

20.7 End-to-End Tests

- Mission success with verified evidence.
- Mission failure with accurate reporting.
- Partial execution.
- Parallel task failure.
- Security denial.
- Recovery failure.
- Rollback failure.
- Diagnostic storage failure.

21. Acceptance Criteria

This architecture is considered implemented only when:

1. All 18 modules use compatible structured error contracts.
2. Errors preserve their original causes.
3. Mission and task correlation is maintained across module boundaries.
4. Important lifecycle events are observable.
5. Sensitive data is redacted.
6. Execution outcomes are distinguishable from verification outcomes.
7. Recovery and rollback preserve original failure context.
8. Parallel task outcomes remain individually traceable.
9. Reports reflect actual evidence.
10. Automated unit, contract, integration, security, and end-to-end tests pass.
11. Failure scenarios are reproducible through diagnostic identifiers.
12. No unresolved critical observability or error-propagation defect remains.

Documentation completion alone does not satisfy these criteria.

22. Implementation Order

Recommended implementation sequence:

1. Define shared error schemas.
2. Define correlation and tracing identifiers.
3. Implement error validation.
4. Implement structured logging.
5. Implement event instrumentation.
6. Integrate error propagation across modules.
7. Integrate evidence correlation.
8. Instrument execution and verification.
9. Instrument recovery and rollback.
10. Integrate parallel execution observability.
11. Implement diagnostic and retention controls.
12. Integrate Reporting Engine.
13. Run contract and integration tests.
14. Run end-to-end failure scenarios.
15. Record PASS/FAIL evidence.

23. Architecture Decisions

- AD-016-001: Structured errors are required across module boundaries.
- AD-016-002: Original error context must be preserved.
- AD-016-003: Correlation identifiers connect related operations.
- AD-016-004: Logs and events must not expose secrets.
- AD-016-005: Execution success and verification success are distinct.
- AD-016-006: Recovery and rollback must remain observable.
- AD-016-007: Parallel task outcomes must remain individually traceable.
- AD-016-008: Reports must be evidence-based.
- AD-016-009: Diagnostic storage and retention must be bounded.
- AD-016-010: Observability does not grant execution authorization.

24. Final Architectural Rule

JARVIS MUST be able to answer these questions for every important operation:

- What was requested?
- Which mission and task did it belong to?
- Which module handled it?
- Which tool or operation was involved?
- Was authorization granted?
- What actually happened?
- What evidence confirms the result?
- Did verification pass?
- Was recovery or rollback attempted?
- What was the final outcome?

If the system cannot answer these questions reliably, the operation is not sufficiently observable.

End of Document — JARVIS-ARCH-016
