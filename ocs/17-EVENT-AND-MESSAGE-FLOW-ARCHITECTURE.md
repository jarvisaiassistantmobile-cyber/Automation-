JARVIS Event and Message Flow Architecture

Document ID: JARVIS-ARCH-017
Version: 1.0.0
Status: Architecture Specification
Repository: Automation-
Folder: "ocs/"
Applies to: All 18 Canonical Runtime Modules

---

1. Purpose

This document defines how the 18 canonical JARVIS runtime modules communicate through structured messages, events, and controlled orchestration.

The purpose is to ensure that:

- Every module communicates through defined contracts.
- Messages reach the correct destination.
- Events represent meaningful state changes.
- Modules do not become tightly coupled.
- Duplicate messages do not cause unintended duplicate execution.
- Message failures are detectable.
- Execution order respects dependencies.
- Parallel operations remain coordinated.
- Security authorization is never bypassed.
- The entire system behaves as one integrated JARVIS platform.

This document defines the architecture. It does not claim that the implementation already exists.

2. Core Communication Principles

JARVIS MUST follow these principles:

1. Contract-Based Communication: Modules communicate using validated shared contracts.
2. Single Ownership: Each module owns its authoritative state.
3. Controlled Orchestration: Mission Commander controls the mission lifecycle.
4. Explicit Routing: Messages are delivered through defined routing mechanisms.
5. Event Separation: Events describe facts; commands request actions.
6. Security Enforcement: Messages requesting executable operations must pass Security Manager authorization.
7. Traceability: Messages and events preserve relevant identifiers.
8. Idempotency: Duplicate delivery must not unintentionally repeat unsafe operations.
9. Failure Visibility: Delivery, processing, and execution failures must be observable.
10. No False Success: Message delivery does not mean task completion.

3. Communication Architecture

The communication architecture contains these supporting components:

- Message Envelope.
- Message Validator.
- Event Dispatcher.
- Message Router.
- Module Registry.
- Correlation Manager.
- Delivery and Retry Controller.
- Dead-Letter Handler.
- Event Store or equivalent persistence mechanism, where required.

These are supporting infrastructure components, not additional canonical runtime modules.

The 18 canonical modules remain unchanged.

4. Command, Event, and Result Separation

JARVIS MUST distinguish three communication types.

4.1 Command

A command requests an operation.

Examples:

- "mission.create"
- "task.create"
- "tool.route"
- "execution.start"
- "verification.request"
- "recovery.request"
- "rollback.request"

A command does not prove that the requested operation succeeded.

4.2 Event

An event records something that has already happened or a state transition that has been accepted.

Examples:

- "mission.accepted"
- "task.created"
- "execution.started"
- "execution.failed"
- "verification.passed"
- "security.authorization.denied"

An event MUST NOT be treated as authorization to perform a sensitive action.

4.3 Result

A result communicates the outcome of a command or operation.

Examples:

- "mission.acceptance.result"
- "tool.routing.result"
- "execution.result"
- "verification.result"
- "recovery.result"
- "rollback.result"

A result MUST identify whether the operation succeeded, failed, was rejected, or remains unresolved.

5. Standard Message Envelope

Every inter-module message MUST use a validated envelope.

The logical structure is:

{
  "message_id": "unique-message-id",
  "message_type": "COMMAND",
  "message_name": "execution.start",
  "schema_version": "1.0.0",
  "source_module": "M09_TOOL_ROUTER",
  "target_module": "M11_AUTOMATION_ENGINE",
  "mission_id": "mission-id",
  "task_id": "task-id",
  "execution_id": "execution-id",
  "correlation_id": "correlation-id",
  "causation_id": "previous-message-id",
  "idempotency_key": "operation-key",
  "created_at": "ISO-8601 timestamp",
  "deadline": null,
  "payload": {},
  "metadata": {}
}

The values above are illustrative examples, not real runtime identifiers.

5.1 Required Fields

- "message_id"
- "message_type"
- "message_name"
- "schema_version"
- "source_module"
- "target_module"
- "correlation_id"
- "created_at"
- "payload"

Mission-related messages SHOULD also include the relevant mission, task, and execution identifiers.

5.2 Optional Fields

- "causation_id"
- "idempotency_key"
- "deadline"
- "metadata"

Optional fields MUST NOT be used to bypass required validation.

6. Message Validation

Before processing, the receiving module MUST validate:

1. Message structure.
2. Message type.
3. Message name.
4. Schema version.
5. Source and destination identity.
6. Required identifiers.
7. Payload structure.
8. Data types.
9. Allowed message transitions.
10. Security requirements.

Invalid messages MUST be rejected with a structured error.

A receiving module MUST NOT silently repair critical missing values or invent authorization information.

7. Canonical Module Communication Responsibilities

M01 — Input Interface

Receives user input and creates validated input messages.

Communicates with:

- M02 Language Processor.
- M18 Reporting Engine for appropriate user-facing responses.

M02 — Language Processor

Processes language input and produces structured language-processing results.

Communicates with:

- M03 Clarification Engine.
- M04 AI Brain.

M03 — Clarification Engine

Determines whether required information is available.

Communicates with:

- M01 Input Interface.
- M04 AI Brain.
- M05 Mission Commander when the request is ready for mission handling.

M04 — AI Brain

Interprets the request and provides reasoning or planning instructions through defined contracts.

Communicates with:

- M03 Clarification Engine.
- M05 Mission Commander.
- M06 Task Planner.

M05 — Mission Commander

Owns mission lifecycle coordination.

Communicates with:

- M06 Task Planner.
- M17 Agent Coordinator.
- M18 Reporting Engine.

It MUST remain the authoritative owner of mission lifecycle state.

M06 — Task Planner

Creates task plans and task relationships.

Communicates with:

- M07 Dependency Manager.
- M05 Mission Commander.

M07 — Dependency Manager

Validates dependencies and determines task readiness.

Communicates with:

- M06 Task Planner.
- M05 Mission Commander.
- M17 Agent Coordinator.

M08 — Tool Registry

Provides validated tool capability information.

Communicates with:

- M09 Tool Router.
- M10 Security Manager where tool metadata is required for authorization.

M09 — Tool Router

Selects and routes operations to appropriate tools.

Communicates with:

- M08 Tool Registry.
- M10 Security Manager.
- M11 Automation Engine.

M10 — Security Manager

Owns authorization decisions and permission enforcement.

Communicates with:

- M09 Tool Router.
- M11 Automation Engine.
- M14 Recovery Manager.
- M15 Rollback Manager.

It MUST NOT delegate its authorization authority to the Event Dispatcher or Message Router.

M11 — Automation Engine

Executes authorized operations.

Communicates with:

- M12 Observer.
- M13 Verification Engine through the defined execution and observation flow.
- M14 Recovery Manager when execution fails.

M12 — Observer

Collects actual execution observations.

Communicates with:

- M13 Verification Engine.
- M14 Recovery Manager where observation failures require handling.

M13 — Verification Engine

Evaluates actual evidence against expected outcomes.

Communicates with:

- M05 Mission Commander.
- M14 Recovery Manager.
- M18 Reporting Engine.

M14 — Recovery Manager

Coordinates controlled recovery.

Communicates with:

- M09 Tool Router.
- M10 Security Manager.
- M11 Automation Engine.
- M13 Verification Engine.
- M15 Rollback Manager.

M15 — Rollback Manager

Coordinates authorized rollback operations.

Communicates with:

- M09 Tool Router.
- M10 Security Manager.
- M11 Automation Engine.
- M12 Observer.
- M13 Verification Engine.

M16 — Workflow Memory

Stores and retrieves eligible workflow information.

Communicates with:

- M04 AI Brain.
- M05 Mission Commander.
- M18 Reporting Engine where appropriate.

Memory storage MUST follow eligibility and security rules.

M17 — Agent Coordinator

Coordinates task execution and parallel work.

Communicates with:

- M05 Mission Commander.
- M07 Dependency Manager.
- M09 Tool Router.
- M10 Security Manager.
- M11 Automation Engine.
- M13 Verification Engine.

M18 — Reporting Engine

Produces user-facing and operational reports.

Receives validated outcomes from relevant modules.

It MUST distinguish actual results from unverified observations.

8. Canonical Mission Message Flow

The normal mission communication flow is:

1. M01 receives user input.
2. M01 sends an input message to M02.
3. M02 processes the language.
4. M02 sends structured information to M03.
5. M03 determines whether clarification is required.
6. If clarification is required, the request returns through M01.
7. If ready, M04 processes the structured request.
8. M04 provides the mission interpretation to M05.
9. M05 creates and owns the mission lifecycle.
10. M06 creates the task plan.
11. M07 validates dependencies.
12. M05 coordinates the approved execution plan.
13. M17 coordinates task execution where required.
14. M09 selects and routes tools.
15. M08 provides registered tool capability information.
16. M10 validates authorization and approval requirements.
17. M11 executes the authorized operation.
18. M12 observes actual results.
19. M13 verifies the expected outcome.
20. M05 updates mission lifecycle state.
21. M16 stores eligible verified workflow information.
22. M18 produces the final report.
23. M01 delivers the appropriate user-facing response.

The exact message schemas and state transitions MUST follow the shared contract specifications.

9. Security-Aware Message Flow

Every message requesting a sensitive or executable operation MUST be subject to the Security Manager's authorization rules.

The following sequence is mandatory:

1. An operation request is created.
2. The Tool Router validates routing requirements.
3. Tool information is obtained from the Tool Registry.
4. The Security Manager evaluates the operation.
5. Approval is requested when required.
6. The authorization result is returned.
7. Only an authorized operation may proceed to execution.
8. The Automation Engine executes the authorized operation.
9. The Observer collects actual results.
10. The Verification Engine evaluates the outcome.

A command message MUST NOT itself grant permission.

A message from a trusted module MUST NOT automatically be considered safe.

10. Event Architecture

Events represent observable facts or accepted state transitions.

Proposed event groups:

Mission Events

- "mission.accepted"
- "mission.started"
- "mission.blocked"
- "mission.completed"
- "mission.failed"
- "mission.cancelled"

Task Events

- "task.created"
- "task.ready"
- "task.blocked"
- "task.started"
- "task.completed"
- "task.failed"

Tool Events

- "tool.registered"
- "tool.unavailable"
- "tool.selected"
- "tool.routing.failed"

Security Events

- "security.authorization.requested"
- "security.authorization.granted"
- "security.authorization.denied"
- "security.approval.required"
- "security.approval.rejected"

Execution Events

- "execution.started"
- "execution.completed"
- "execution.failed"
- "execution.timed_out"

Verification Events

- "verification.started"
- "verification.passed"
- "verification.failed"
- "verification.inconclusive"

Recovery Events

- "recovery.started"
- "recovery.completed"
- "recovery.failed"

Rollback Events

- "rollback.requested"
- "rollback.authorized"
- "rollback.started"
- "rollback.completed"
- "rollback.failed"
- "rollback.verified"

These are proposed event names. Final schemas must be defined and validated before implementation.

11. Event Delivery Rules

The Event Dispatcher MUST:

- Validate event envelopes.
- Preserve event identifiers.
- Preserve correlation information.
- Deliver events to authorized subscribers.
- Detect delivery failures.
- Support defined retry behavior.
- Prevent uncontrolled duplicate processing.
- Record delivery outcomes where required.

The Event Dispatcher MUST NOT:

- Authorize execution.
- Modify another module's authoritative state.
- Invent successful outcomes.
- Hide failed deliveries.
- Convert an event into an executable command without explicit handling.

12. Message Delivery and Reliability

The architecture SHOULD support:

- Reliable delivery for critical operations.
- Explicit delivery acknowledgements.
- Bounded retry.
- Duplicate detection.
- Message expiration or deadline handling.
- Failure isolation.
- Dead-letter handling.
- Safe replay where supported.

Delivery guarantees MUST be defined per message category.

The architecture MUST NOT claim universal exactly-once delivery.

Where duplicate delivery is possible, idempotency and deduplication MUST prevent unintended repeated effects.

13. Idempotency and Duplicate Handling

Messages that may trigger state changes SHOULD carry an idempotency key.

The receiving module SHOULD:

1. Validate the idempotency key.
2. Check whether the operation was already processed.
3. Return the recorded outcome when safe and applicable.
4. Avoid repeating completed side effects.
5. Preserve distinct identifiers for genuinely new operations.

Idempotency records MUST have defined retention and scope.

Non-idempotent operations MUST receive additional safeguards before retry or replay.

14. Parallel Message Flow

Parallel execution MUST follow validated task dependencies.

The sequence is:

1. M06 creates tasks.
2. M07 validates dependencies.
3. M05 approves the mission execution plan according to its lifecycle responsibilities.
4. M17 coordinates eligible independent tasks.
5. Each task receives a unique task and execution context.
6. Each executable operation passes through M09 and M10.
7. M11 executes authorized operations.
8. M12 observes results.
9. M13 verifies outcomes.
10. M17 aggregates task results.
11. M05 updates the mission lifecycle.
12. M18 reports the final outcome.

Parallel execution MUST NOT bypass dependencies, authorization, or verification.

One task's success MUST NOT conceal another task's failure.

15. Recovery Message Flow

When execution fails:

1. M11 reports the structured failure.
2. M12 provides available observations.
3. M13 evaluates whether the expected result was achieved.
4. M14 evaluates recovery options.
5. M14 preserves the original error context.
6. The recovery operation re-enters M09.
7. M10 revalidates authorization.
8. M11 executes an authorized recovery operation.
9. M12 observes the result.
10. M13 verifies the result.
11. M05 receives the final task outcome.
12. M18 reports the result.

Recovery MUST NOT create an independent authorization bypass.

16. Rollback Message Flow

Rollback follows this sequence:

1. A rollback requirement is identified.
2. M15 validates the relevant checkpoint.
3. M15 creates a rollback request.
4. The request enters M09.
5. M10 evaluates authorization.
6. M11 executes the authorized rollback.
7. M12 observes the resulting state.
8. M13 verifies the rollback outcome.
9. M15 records the rollback result.
10. M05 receives the updated mission outcome.
11. M18 reports the result.

Rollback execution success MUST NOT automatically be considered successful restoration.

17. Cancellation and Timeout

Cancellation and timeout are distinct conditions.

Cancellation

- A cancellation request must be represented explicitly.
- Mission Commander owns mission lifecycle cancellation.
- Modules must respect cancellation according to their contracts.
- Cancellation MUST NOT automatically imply rollback.

Timeout

- A timeout must be reported as a distinct outcome.
- A timeout MUST NOT prove that an external operation did not occur.
- The actual state SHOULD be inspected before retrying an uncertain operation.
- Deadline expiration must be traceable.

18. Dead-Letter and Failed Message Handling

Messages that cannot be successfully processed SHOULD be placed in a controlled failure-handling mechanism.

A dead-letter record SHOULD preserve:

- Message identifier.
- Original message type.
- Source module.
- Target module.
- Correlation identifier.
- Failure category.
- Failure timestamp.
- Safe diagnostic context.
- Retry history.

Dead-letter handling MUST:

- Respect security policies.
- Prevent uncontrolled replay.
- Avoid exposing secrets.
- Preserve the original failure.
- Support authorized diagnosis.

Replaying a message MUST NOT automatically authorize its underlying operation.

19. Message Versioning and Compatibility

Every shared message schema MUST have a version.

The architecture SHOULD support:

- Backward-compatible changes where possible.
- Explicit breaking-change identification.
- Schema validation.
- Compatibility tests.
- Controlled migration.
- Rejection of unsupported versions.

Modules MUST NOT silently interpret an incompatible payload as a valid message.

20. Observability Integration

All important messages and events SHOULD be connected to the observability architecture.

The system SHOULD record:

- Message ID.
- Event ID where applicable.
- Correlation ID.
- Causation ID.
- Source and target modules.
- Delivery status.
- Processing status.
- Error identifier.
- Relevant evidence references.

Sensitive payload contents MUST NOT be exposed in logs.

See JARVIS-ARCH-016 for the detailed error-handling and observability architecture.

21. Integration Testing Requirements

The implementation MUST include tests for:

Message Contract Tests

- Valid envelopes.
- Missing required fields.
- Invalid message types.
- Invalid source or destination.
- Unsupported schema versions.
- Invalid payloads.

Routing Tests

- Correct destination.
- Unknown destination.
- Unavailable module.
- Invalid route.
- Routing failure propagation.

Event Tests

- Correct event emission.
- Event schema validation.
- Subscriber delivery.
- Failed delivery handling.
- Duplicate event processing.

Reliability Tests

- Retry limits.
- Duplicate command handling.
- Idempotency.
- Dead-letter handling.
- Message expiration.
- Safe replay.

Security Tests

- Unauthorized command rejection.
- Approval requirements.
- Prompt injection in payloads.
- Security context preservation.
- No authorization through event delivery.

Integration Tests

- Complete mission message flow.
- Clarification loop.
- Dependency blocking.
- Tool routing.
- Execution and verification.
- Recovery.
- Rollback.
- Parallel task coordination.
- Cancellation and timeout.
- Accurate final reporting.

22. Acceptance Criteria

The architecture is considered implemented only when:

1. All 18 canonical modules communicate through defined contracts.
2. Commands, events, and results are distinguishable.
3. Message envelopes are validated.
4. Message identifiers and correlation identifiers are preserved.
5. Routing failures are observable.
6. Duplicate handling is safe.
7. Critical delivery failures are detectable.
8. Dead-letter handling is controlled.
9. Security authorization cannot be bypassed through messages or events.
10. Parallel tasks preserve individual outcomes.
11. Recovery and rollback follow authorized communication paths.
12. Schema compatibility is tested.
13. End-to-end integration tests pass.
14. No unresolved critical communication defect remains.

Documentation completion alone does not satisfy these criteria.

23. Implementation Order

Recommended implementation sequence:

1. Define shared message envelope schemas.
2. Define command, event, and result types.
3. Implement message validation.
4. Implement module routing.
5. Implement event dispatch.
6. Implement correlation and causation tracking.
7. Implement delivery acknowledgements.
8. Implement idempotency and duplicate handling.
9. Implement retry and dead-letter handling.
10. Integrate Security Manager authorization.
11. Integrate mission and task lifecycle events.
12. Integrate parallel execution.
13. Integrate recovery and rollback.
14. Integrate observability.
15. Run contract, integration, and end-to-end tests.

24. Architecture Decisions

- AD-017-001: Inter-module communication uses validated shared message contracts.
- AD-017-002: Commands, events, and results are separate message types.
- AD-017-003: Mission Commander owns mission lifecycle state.
- AD-017-004: Security Manager owns authorization decisions.
- AD-017-005: Event delivery does not authorize execution.
- AD-017-006: Message identifiers and correlation identifiers support traceability.
- AD-017-007: Duplicate delivery must be handled safely.
- AD-017-008: Retry and replay must respect idempotency and authorization.
- AD-017-009: Parallel task outcomes must remain individually traceable.
- AD-017-010: Recovery and rollback must use authorized communication paths.
- AD-017-011: Message schema versions must be validated.
- AD-017-012: Communication infrastructure is supporting infrastructure, not an additional canonical runtime module.

25. Final Architectural Rule

JARVIS MUST operate as one coordinated system, not as a collection of isolated modules.

Every command must have a defined destination and contract.

Every event must represent a traceable fact.

Every result must preserve its actual outcome.

Every executable operation must pass through the required security controls.

Every failure must remain visible.

Every mission must preserve its end-to-end communication history.

End of Document — JARVIS-ARCH-017
