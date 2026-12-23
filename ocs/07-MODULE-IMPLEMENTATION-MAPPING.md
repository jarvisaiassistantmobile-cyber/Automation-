
# JARVIS MODULE IMPLEMENTATION MAPPING

**Document ID:** JARVIS-ARCH-007  
**Document Version:** 1.0.0  
**Document Type:** Architecture Implementation Mapping  
**Status:** Proposed Implementation Mapping  
**Canonical Module Count:** 18  
**Parent Documents:**
- 01-JARVIS-MASTER-VISION.md
- 02-SYSTEM-BOUNDARIES-AND-DECISIONS.md
- 03-MODULE-INTERFACES-AND-DATA-CONTRACTS.md
- 04-SECURITY-PRINCIPLES-AND-PERMISSION-MODEL.md
- 05-TESTING-AND-QUALITY-STRATEGY.md
- 06-LANGUAGE-PIPELINE-IMPLEMENTATION-SPECIFICATION.md

---

## 1. PURPOSE

This document defines how the 18 canonical JARVIS modules will be translated from architecture specifications into an organized, testable, maintainable, and integrated software implementation.

It establishes:

- Proposed source-code organization.
- Module-to-file mapping.
- Module responsibilities.
- Module input and output boundaries.
- Dependency relationships.
- Shared contract locations.
- Implementation sequence.
- Unit test locations.
- Integration test locations.
- Cross-module integration requirements.
- Existing repository inspection requirements.
- Implementation evidence requirements.
- PASS and FAIL acceptance rules.

This document is an implementation planning specification.

It does not claim that the proposed folders, source files, modules, or tests already exist.

Actual implementation status must be established through repository inspection and executable verification.

---

## 2. ARCHITECTURAL AUTHORITY

The following documents are the architectural sources of truth:

| Document | Authority |
|---|---|
| JARVIS-ARCH-001 | Master vision and canonical architecture |
| JARVIS-ARCH-002 | System boundaries and architectural decisions |
| JARVIS-ARCH-003 | Module interfaces and data contracts |
| JARVIS-ARCH-004 | Security and permission model |
| JARVIS-ARCH-005 | Testing and quality strategy |
| JARVIS-ARCH-006 | Language pipeline implementation specification |
| JARVIS-ARCH-007 | Module implementation mapping |

If an implementation decision conflicts with an existing architectural contract, implementation must stop until the conflict is reviewed and resolved.

This document must not silently redefine module responsibilities.

The architecture contains exactly 18 canonical runtime modules.

Development utilities, test helpers, adapters, repositories, interfaces, and infrastructure packages do not become additional canonical runtime modules.

---

## 3. CANONICAL MODULE REGISTRY

The official module names are:

| ID | Canonical Module | Primary Responsibility |
|---|---|---|
| M01 | Input Interface | Receive and preserve user input |
| M02 | Language Processor | Process language while preserving meaning |
| M03 | Clarification Engine | Identify missing or ambiguous information |
| M04 | AI Brain | Understand intent and recommend reasoning strategies |
| M05 | Mission Commander | Coordinate mission lifecycle |
| M06 | Task Planner | Decompose goals into executable tasks |
| M07 | Dependency Manager | Validate dependencies and execution order |
| M08 | Tool Registry | Maintain authoritative tool catalogue |
| M09 | Tool Router | Select and route registered capabilities |
| M10 | Security Manager | Enforce permission and authorization |
| M11 | Automation Engine | Execute authorized tasks |
| M12 | Observer | Observe execution and collect evidence |
| M13 | Verification Engine | Verify actual outcomes |
| M14 | Recovery Manager | Diagnose failures and coordinate recovery |
| M15 | Rollback Manager | Restore supported previous states |
| M16 | Workflow Memory | Store and retrieve eligible verified knowledge |
| M17 | Agent Coordinator | Coordinate independent parallel tasks |
| M18 | Reporting Engine | Communicate actual progress and outcomes |

These names must remain consistent across implementation, tests, events, logs, documentation, and contracts.

---

## 4. REPOSITORY IMPLEMENTATION PRINCIPLES

### 4.1 Inspect Before Creating

Before creating or modifying any source file:

1. Inspect the current repository tree.
2. Identify existing source files.
3. Identify existing tests.
4. Identify existing package configuration.
5. Identify existing workflows.
6. Identify existing implementations that may already satisfy a requirement.
7. Identify incomplete or conflicting implementations.
8. Preserve existing working code.
9. Record the inspection evidence.
10. Create only the missing implementation components.

An existing file must not be overwritten merely because this document proposes a similar filename.

### 4.2 One Responsibility Per Module

Each canonical module must have a clearly defined responsibility.

A module may contain multiple internal files, classes, functions, or adapters.

However, internal implementation details must not create competing ownership of authoritative state.

### 4.3 Contract-First Implementation

Module communication must follow the shared contracts defined in JARVIS-ARCH-003.

Modules must not communicate by depending on undocumented internal implementation details.

### 4.4 Dependency Injection

Modules should receive required dependencies through explicit dependency injection or an equivalent controlled interface.

Avoid uncontrolled global state and hidden cross-module dependencies.

### 4.5 No Direct Security Bypass

Every executable operation must pass through the defined Tool Router and Security Manager authorization path.

No module may directly bypass the required security boundary.

### 4.6 Independent and Integrated Verification

Every module requires:

- Unit tests.
- Contract tests where applicable.
- Integration tests for real dependencies.
- Failure-path tests.
- Security tests where applicable.
- Regression tests.

A passing unit test alone does not prove that the module works correctly with the complete system.

---

## 5. PROPOSED REPOSITORY STRUCTURE

The following is the proposed logical structure.

It must be reconciled with the actual repository before implementation.

```text
Automation-/
│
├── README.md
│
├── ocs/
│   ├── 01-JARVIS-MASTER-VISION.md
│   ├── 02-SYSTEM-BOUNDARIES-AND-DECISIONS.md
│   ├── 03-MODULE-INTERFACES-AND-DATA-CONTRACTS.md
│   ├── 04-SECURITY-PRINCIPLES-AND-PERMISSION-MODEL.md
│   ├── 05-TESTING-AND-QUALITY-STRATEGY.md
│   ├── 06-LANGUAGE-PIPELINE-IMPLEMENTATION-SPECIFICATION.md
│   └── 07-MODULE-IMPLEMENTATION-MAPPING.md
│
├── src/
│   │
│   ├── core/
│   │   ├── input-interface/
│   │   ├── language-processor/
│   │   ├── clarification-engine/
│   │   ├── ai-brain/
│   │   ├── mission-commander/
│   │   ├── task-planner/
│   │   ├── dependency-manager/
│   │   ├── tool-registry/
│   │   ├── tool-router/
│   │   ├── security-manager/
│   │   ├── automation-engine/
│   │   ├── observer/
│   │   ├── verification-engine/
│   │   ├── recovery-manager/
│   │   ├── rollback-manager/
│   │   ├── workflow-memory/
│   │   ├── agent-coordinator/
│   │   └── reporting-engine/
│   │
│   ├── contracts/
│   │   ├── common/
│   │   ├── input/
│   │   ├── language/
│   │   ├── clarification/
│   │   ├── intent/
│   │   ├── mission/
│   │   ├── task/
│   │   ├── dependency/
│   │   ├── tool/
│   │   ├── security/
│   │   ├── execution/
│   │   ├── observation/
│   │   ├── verification/
│   │   ├── recovery/
│   │   ├── rollback/
│   │   ├── memory/
│   │   ├── agent/
│   │   └── reporting/
│   │
│   ├── orchestration/
│   │   ├── application-runtime/
│   │   ├── module-container/
│   │   ├── event-dispatcher/
│   │   └── lifecycle-coordinator/
│   │
│   ├── adapters/
│   │   ├── ai/
│   │   ├── tools/
│   │   ├── storage/
│   │   ├── voice/
│   │   └── android/
│   │
│   ├── infrastructure/
│   │   ├── configuration/
│   │   ├── logging/
│   │   ├── persistence/
│   │   ├── clock/
│   │   └── observability/
│   │
│   └── index/
│       └── application-entry/
│
├── test/
│   ├── unit/
│   │   ├── input-interface/
│   │   ├── language-processor/
│   │   ├── clarification-engine/
│   │   ├── ai-brain/
│   │   ├── mission-commander/
│   │   ├── task-planner/
│   │   ├── dependency-manager/
│   │   ├── tool-registry/
│   │   ├── tool-router/
│   │   ├── security-manager/
│   │   ├── automation-engine/
│   │   ├── observer/
│   │   ├── verification-engine/
│   │   ├── recovery-manager/
│   │   ├── rollback-manager/
│   │   ├── workflow-memory/
│   │   ├── agent-coordinator/
│   │   └── reporting-engine/
│   │
│   ├── contract/
│   ├── integration/
│   ├── end-to-end/
│   ├── security/
│   ├── recovery/
│   ├── concurrency/
│   ├── regression/
│   └── fixtures/
│
├── scripts/
│   ├── validation/
│   ├── test/
│   └── reporting/
│
├── docs/
│   ├── development/
│   ├── decisions/
│   └── implementation-evidence/
│
└── package.json
```

### 5.1 Structure Status

All paths in this section are proposed logical paths.

They must not be treated as confirmed repository files until they are created and inspected.

The actual project language, build system, and runtime must be confirmed during repository inspection.

### 5.2 File Naming Rules

Use predictable, responsibility-based filenames.

Examples:

```text
input-interface/
    input-interface.mjs
    input-validator.mjs
    input-record.mjs

language-processor/
    language-processor.mjs
    language-detector.mjs
    text-normalizer.mjs
    entity-preserver.mjs

clarification-engine/
    clarification-engine.mjs
    missing-information.mjs
    ambiguity-detector.mjs
    clarification-validator.mjs
```

These are naming proposals, not claims that these files already exist.

---

## 6. MODULE IMPLEMENTATION MAPPING

### 6.1 M01 — Input Interface

**Proposed directory:**

```text
src/core/input-interface/
```

**Responsibilities:**

- Receive text input.
- Receive voice input.
- Preserve original instructions.
- Attach input metadata.
- Support cancellation.
- Forward validated input records to Language Processor.

**Proposed implementation files:**

```text
input-interface.mjs
input-validator.mjs
input-record.mjs
input-session.mjs
```

**Input:**

- Original text or voice reference.
- Input source.
- Session reference.
- Timestamp.

**Output:**

- Input record.
- Original content reference.
- Input metadata.

**Primary dependency:**

- Language Processor.

**Must not:**

- Independently interpret the complete user goal.
- Execute tools.
- Discard original instructions.

**Unit tests:**

```text
test/unit/input-interface/
```

Required tests:

- Text input acceptance.
- Voice reference acceptance.
- Original instruction preservation.
- Invalid input rejection.
- Metadata validation.
- Cancellation handling.

### 6.2 M02 — Language Processor

**Proposed directory:**

```text
src/core/language-processor/
```

**Responsibilities:**

- Detect Telugu and English.
- Process Telugu-English mixed language.
- Normalize text.
- Preserve entities and constraints.
- Prepare speech output.
- Provide language confidence when available.

**Proposed implementation files:**

```text
language-processor.mjs
language-detector.mjs
text-normalizer.mjs
entity-preserver.mjs
speech-text-formatter.mjs
language-metadata.mjs
```

**Input:**

- Validated input record.

**Output:**

- Original text reference.
- Normalized text.
- Detected language.
- Confidence information.
- Language metadata.

**Dependencies:**

- Input Interface.
- Shared language contracts.

**Must not:**

- Invent missing requirements.
- Change user intent.
- Authorize actions.

**Unit tests:**

```text
test/unit/language-processor/
```

Required tests:

- Telugu detection.
- English detection.
- Mixed-language detection.
- Entity preservation.
- Constraint preservation.
- Normalization.
- Original-text preservation.
- Unsupported-language handling.

### 6.3 M03 — Clarification Engine

**Proposed directory:**

```text
src/core/clarification-engine/
```

**Responsibilities:**

- Identify missing information.
- Detect ambiguity.
- Detect conflicting constraints.
- Check information already supplied.
- Ask the smallest useful question.
- Validate clarification answers.
- Preserve clarification history.

**Proposed implementation files:**

```text
clarification-engine.mjs
missing-information.mjs
ambiguity-detector.mjs
conflict-detector.mjs
clarification-question.mjs
clarification-validator.mjs
clarification-state.mjs
```

**Input:**

- Normalized user goal.
- Relevant context.
- Required information schema.

**Output:**

- Clarification state.
- Missing fields.
- Ambiguities.
- Conflicts.
- Question.
- Validated information.

**Allowed clarification states:**

```text
READY
NEEDS_CLARIFICATION
INVALID_INPUT
```

**Dependencies:**

- Language Processor.
- Shared clarification contracts.
- Relevant context interfaces.

**Must not:**

- Invent critical missing information.
- Ask for information already supplied.
- Independently create an execution plan.

**Unit tests:**

```text
test/unit/clarification-engine/
```

Required tests:

- Missing information detection.
- Already-provided information recognition.
- Ambiguity detection.
- Conflict detection.
- Minimal question generation.
- Clarification answer validation.
- Clarification history preservation.

### 6.4 M04 — AI Brain

**Proposed directory:**

```text
src/core/ai-brain/
```

**Responsibilities:**

- Understand complete user intent.
- Analyze context.
- Identify assumptions.
- Identify uncertainty.
- Recommend planning strategies.
- Produce structured intent.
- Request additional clarification when necessary.

**Proposed implementation files:**

```text
ai-brain.mjs
intent-analyzer.mjs
context-analyzer.mjs
assumption-detector.mjs
uncertainty-analyzer.mjs
strategy-recommender.mjs
structured-intent.mjs
```

**Input:**

- Validated user goal.
- Clarification result.
- Context references.

**Output:**

- Structured intent.
- Goal constraints.
- Assumptions.
- Recommended strategy.
- Uncertainty information.

**Dependencies:**

- Language Processor.
- Clarification Engine.
- AI provider adapters.
- Shared intent contracts.

**Must not:**

- Independently authorize execution.
- Bypass Clarification Engine.
- Replace Security Manager.
- Report unverified success.

If deeper reasoning identifies missing critical information, the request must return to Clarification Engine.

**Unit tests:**

```text
test/unit/ai-brain/
```

Required tests:

- Intent extraction.
- Constraint preservation.
- Assumption identification.
- Uncertainty identification.
- Structured intent validation.
- Clarification handoff.
- AI provider failure handling.

### 6.5 M05 — Mission Commander

**Proposed directory:**

```text
src/core/mission-commander/
```

**Responsibilities:**

- Create missions.
- Coordinate modules.
- Track mission lifecycle.
- Coordinate planning.
- Track task states.
- Handle cancellation.
- Receive verification results.
- Aggregate task outcomes.
- Determine final mission outcome.
- Trigger Reporting Engine.

**Proposed implementation files:**

```text
mission-commander.mjs
mission-manager.mjs
mission-state-machine.mjs
mission-lifecycle.mjs
mission-result-aggregator.mjs
mission-finalizer.mjs
```

**Input:**

- Validated goal.
- Structured intent.
- Execution plan.
- Task results.
- Verification results.
- Recovery summary.

**Output:**

- Mission record.
- Coordination instructions.
- Mission result.

**Dependencies:**

- AI Brain.
- Task Planner.
- Dependency Manager.
- Agent Coordinator.
- Verification Engine.
- Recovery Manager.
- Rollback Manager.
- Workflow Memory.
- Reporting Engine.

**Authoritative ownership:**

Mission Commander is the only module that owns mission lifecycle transitions.

**Must not:**

- Execute tools directly.
- Declare success without required verification.
- Hide partial completion.
- Override Security Manager authorization.

**Unit tests:**

```text
test/unit/mission-commander/
```

Required tests:

- Mission creation.
- Mission identity preservation.
- Lifecycle transitions.
- Cancellation.
- Partial completion.
- Verification-dependent success.
- Failure handling.
- Final reporting handoff.

### 6.6 M06 — Task Planner

**Proposed directory:**

```text
src/core/task-planner/
```

**Responsibilities:**

- Decompose mission goals.
- Define task inputs and outputs.
- Identify required capabilities.
- Define dependencies.
- Define verification conditions.
- Define recovery considerations.
- Revise plans when authorized.

**Proposed implementation files:**

```text
task-planner.mjs
goal-decomposer.mjs
task-definition.mjs
capability-requirements.mjs
plan-validator.mjs
plan-version-manager.mjs
verification-condition-builder.mjs
```

**Input:**

- Mission goal.
- Structured intent.
- Constraints.
- Available capability information.

**Output:**

- Versioned execution plan.
- Task definitions.
- Expected outputs.
- Verification conditions.

**Dependencies:**

- Mission Commander.
- AI Brain.
- Tool Registry capability information.
- Dependency Manager.

**Must not:**

- Execute tasks.
- Bypass Dependency Manager.
- Assume unavailable capabilities exist.

**Unit tests:**

```text
test/unit/task-planner/
```

Required tests:

- Goal decomposition.
- Task definition validation.
- Capability requirement validation.
- Dependency declaration.
- Plan versioning.
- Verification condition generation.
- Plan revision.

### 6.7 M07 — Dependency Manager

**Proposed directory:**

```text
src/core/dependency-manager/
```

**Responsibilities:**

- Build dependency graphs.
- Detect circular dependencies.
- Determine execution order.
- Identify independent tasks.
- Identify blocked tasks.
- Support dependency-aware parallel execution.
- Propagate dependency failures.

**Proposed implementation files:**

```text
dependency-manager.mjs
dependency-graph.mjs
dependency-validator.mjs
execution-order.mjs
parallel-group-builder.mjs
blocked-task-detector.mjs
dependency-failure-propagator.mjs
```

**Input:**

- Validated execution plan.

**Output:**

- Validated dependency graph.
- Execution order.
- Independent task groups.
- Blocked task information.

**Dependencies:**

- Task Planner.
- Mission Commander.
- Agent Coordinator.

**Must not:**

- Execute tools.
- Bypass authorization.
- Start dependent tasks before prerequisites are satisfied.

**Unit tests:**

```text
test/unit/dependency-manager/
```

Required tests:

- Dependency graph construction.
- Valid execution ordering.
- Circular dependency rejection.
- Independent task identification.
- Blocked task detection.
- Dependency failure propagation.
- Parallel eligibility.

### 6.8 M08 — Tool Registry

**Proposed directory:**

```text
src/core/tool-registry/
```

**Responsibilities:**

- Register approved tools.
- Validate tool definitions.
- Maintain unique tool identifiers.
- Store schemas.
- Store permission requirements.
- Store risk classifications.
- Store timeout and retry policies.
- Store availability.
- Provide capability lookup.

**Proposed implementation files:**

```text
tool-registry.mjs
tool-definition.mjs
tool-schema-validator.mjs
tool-catalogue.mjs
tool-availability.mjs
capability-index.mjs
tool-registration-validator.mjs
```

**Input:**

- Tool definition.
- Capability requirements.

**Output:**

- Validated tool definition.
- Capability matches.
- Tool availability.

**Dependencies:**

- Shared tool contracts.
- Approved tool adapters.
- Configuration infrastructure.

**Must not:**

- Execute unknown tools.
- Treat registration as execution authorization.
- Accept invalid tool definitions.

**Unit tests:**

```text
test/unit/tool-registry/
```

Required tests:

- Tool registration.
- Duplicate identifier rejection.
- Schema validation.
- Capability lookup.
- Availability updates.
- Invalid definition rejection.
- Tool disable operation.

### 6.9 M09 — Tool Router

**Proposed directory:**

```text
src/core/tool-router/
```

**Responsibilities:**

- Match task requirements to registered tools.
- Validate tool inputs.
- Check availability.
- Select suitable tools.
- Produce routing decisions.
- Handle routing failures.
- Route execution requests through Security Manager.

**Proposed implementation files:**

```text
tool-router.mjs
capability-matcher.mjs
tool-selector.mjs
tool-input-validator.mjs
routing-decision.mjs
routing-revalidator.mjs
```

**Input:**

- Task definition.
- Tool Registry information.
- Required capabilities.
- Execution context.

**Output:**

- Routing decision.
- Selected tool.
- Validated parameters.
- Permission requirements.

**Dependencies:**

- Dependency Manager.
- Tool Registry.
- Security Manager.

**Must not:**

- Execute tools directly.
- Use unregistered tools.
- Bypass Security Manager.
- Treat tool selection as authorization.

**Unit tests:**

```text
test/unit/tool-router/
```

Required tests:

- Capability matching.
- Tool selection.
- Input validation.
- Unavailable tool handling.
- Routing failure.
- Routing decision revalidation.
- Security handoff.

### 6.10 M10 — Security Manager

**Proposed directory:**

```text
src/core/security-manager/
```

**Responsibilities:**

- Evaluate action risk.
- Check permissions.
- Enforce least privilege.
- Apply default-deny rules.
- Request explicit approval when required.
- Validate approval decisions.
- Reject expired or revoked approvals.
- Match approval to exact action and parameters.
- Protect credentials.
- Record security decisions.
- Reject unauthorized execution.

**Proposed implementation files:**

```text
security-manager.mjs
risk-evaluator.mjs
permission-checker.mjs
approval-manager.mjs
authorization-validator.mjs
authorization-record.mjs
credential-protector.mjs
security-audit.mjs
```

**Input:**

- Routing decision.
- Tool definition.
- Exact action and target.
- Required permission scopes.
- Relevant approval record.

**Output:**

- Authorization status.
- Authorization identifier.
- Permission scopes.
- Action digest.
- Expiration information.
- Security decision evidence.

**Dependencies:**

- Tool Router.
- Tool Registry.
- Security policy configuration.
- Approval interface.
- Secure credential infrastructure.

**Must not:**

- Allow execution without required authorization.
- Reuse approval for a different action.
- Accept expired or revoked approval.
- Trust AI reasoning as a replacement for authorization.

**Unit tests:**

```text
test/unit/security-manager/
```

Required tests:

- Default-deny behavior.
- Least-privilege enforcement.
- Permission checks.
- Approval validation.
- Expired approval rejection.
- Revoked approval rejection.
- Action digest matching.
- Unauthorized execution rejection.
- Credential protection.

### 6.11 M11 — Automation Engine

**Proposed directory:**

```text
src/core/automation-engine/
```

**Responsibilities:**

- Execute authorized operations.
- Coordinate approved tool adapters.
- Track execution state.
- Enforce timeouts.
- Support safe cancellation.
- Enforce idempotency.
- Record execution events.
- Return structured execution results.
- Report failures.

**Proposed implementation files:**

```text
automation-engine.mjs
execution-manager.mjs
execution-context.mjs
tool-adapter-runner.mjs
execution-timeout.mjs
execution-cancellation.mjs
idempotency-manager.mjs
execution-result.mjs
```

**Input:**

- Validated routing decision.
- Valid authorization.
- Task context.
- Execution parameters.

**Output:**

- Execution record.
- Tool output.
- Execution events.
- Error details.
- Evidence references.

**Dependencies:**

- Tool Router.
- Security Manager.
- Approved tool adapters.
- Observer.

**Must not:**

- Execute unauthorized operations.
- Invent tool capabilities.
- Independently declare mission success.
- Blindly repeat non-idempotent operations.

**Unit tests:**

```text
test/unit/automation-engine/
```

Required tests:

- Authorized execution.
- Unauthorized execution rejection.
- Timeout handling.
- Cancellation.
- Idempotency.
- Adapter failure.
- Execution event recording.
- Structured result generation.

### 6.12 M12 — Observer

**Proposed directory:**

```text
src/core/observer/
```

**Responsibilities:**

- Observe task execution.
- Collect execution events.
- Track relevant states.
- Detect unexpected states.
- Detect timeouts and failures.
- Monitor tool responses.
- Collect execution evidence.
- Provide evidence to Verification Engine.

**Proposed implementation files:**

```text
observer.mjs
execution-monitor.mjs
event-collector.mjs
state-observer.mjs
anomaly-detector.mjs
evidence-collector.mjs
observation-record.mjs
```

**Input:**

- Execution identifier.
- Execution events.
- Expected state.
- Available observation sources.

**Output:**

- Observation record.
- Actual state.
- Evidence references.
- Detected anomalies.

**Dependencies:**

- Automation Engine.
- Verification Engine.
- Approved observation adapters.

**Must not:**

- Silently modify protected resources.
- Treat a tool response as verified completion.
- Replace Verification Engine's outcome decision.

**Unit tests:**

```text
test/unit/observer/
```

Required tests:

- Execution observation.
- Event collection.
- State tracking.
- Anomaly detection.
- Missing evidence detection.
- Observation failure handling.

### 6.13 M13 — Verification Engine

**Proposed directory:**

```text
src/core/verification-engine/
```

**Responsibilities:**

- Compare expected and actual outcomes.
- Verify task results.
- Validate generated artifacts.
- Validate supported application states.
- Detect partial completion.
- Detect missing evidence.
- Produce verification reports.

**Proposed implementation files:**

```text
verification-engine.mjs
result-verifier.mjs
artifact-verifier.mjs
external-state-verifier.mjs
evidence-validator.mjs
verification-report.mjs
verification-gap-detector.mjs
```

**Input:**

- Expected outcomes.
- Actual observed state.
- Evidence references.
- Verification conditions.

**Output:**

- Verification result.
- Evidence references.
- Explanation.
- Verification status.

**Dependencies:**

- Observer.
- Shared verification contracts.
- Approved verification adapters.
- Mission Commander.

**Must not:**

- Fabricate evidence.
- Accept unsupported success claims.
- Convert inconclusive verification into PASS.

**Unit tests:**

```text
test/unit/verification-engine/
```

Required tests:

- Expected-versus-actual comparison.
- Artifact verification.
- Evidence validation.
- Partial completion.
- Missing evidence.
- Inconclusive verification.
- Verification failure reporting.

### 6.14 M14 — Recovery Manager

**Proposed directory:**

```text
src/core/recovery-manager/
```

**Responsibilities:**

- Classify failures.
- Determine failure impact.
- Evaluate retry safety.
- Identify repair eligibility.
- Propose safe repair actions.
- Coordinate recovery.
- Preserve original errors.
- Request updated authorization when needed.
- Report recovery outcomes.

**Proposed implementation files:**

```text
recovery-manager.mjs
failure-classifier.mjs
retry-safety-evaluator.mjs
repair-planner.mjs
recovery-coordinator.mjs
recovery-attempt.mjs
recovery-result.mjs
```

**Input:**

- Original error.
- Execution history.
- Verification result.
- Retry policy.
- Current system state.

**Output:**

- Recovery decision.
- Retry proposal.
- Repair proposal.
- Recovery status.
- Recovery evidence.

**Dependencies:**

- Mission Commander.
- Tool Router.
- Security Manager.
- Automation Engine.
- Observer.
- Verification Engine.

**Must not:**

- Bypass Tool Router.
- Bypass Security Manager.
- Repeat unsafe operations.
- Erase original failure information.

**Unit tests:**

```text
test/unit/recovery-manager/
```

Required tests:

- Failure classification.
- Retry safety.
- Non-idempotent retry prevention.
- Repair eligibility.
- Original error preservation.
- Authorization revalidation.
- Recovery outcome reporting.

### 6.15 M15 — Rollback Manager

**Proposed directory:**

```text
src/core/rollback-manager/
```

**Responsibilities:**

- Create checkpoints.
- Validate checkpoint integrity.
- Identify rollback eligibility.
- Coordinate rollback.
- Preserve existing data where possible.
- Record rollback history.
- Verify restored state.

**Proposed implementation files:**

```text
rollback-manager.mjs
checkpoint-manager.mjs
checkpoint-validator.mjs
rollback-eligibility.mjs
rollback-coordinator.mjs
rollback-record.mjs
rollback-verifier.mjs
```

**Input:**

- Target resource.
- Checkpoint reference.
- Original execution context.
- Rollback reason.
- Required permissions.

**Output:**

- Rollback record.
- Restored state.
- Verification result.
- Evidence references.

**Dependencies:**

- Mission Commander.
- Security Manager.
- Tool Router.
- Automation Engine.
- Observer.
- Verification Engine.

**Must not:**

- Bypass Security Manager.
- Assume restoration is always possible.
- Report rollback success without verification.
- Delete original failure information.

**Unit tests:**

```text
test/unit/rollback-manager/
```

Required tests:

- Checkpoint creation.
- Checkpoint integrity.
- Rollback eligibility.
- Authorization requirement.
- Rollback execution.
- Restored-state verification.
- Rollback failure handling.

### 6.16 M16 — Workflow Memory

**Proposed directory:**

```text
src/core/workflow-memory/
```

**Responsibilities:**

- Store eligible verified workflows.
- Retrieve relevant workflow records.
- Track provenance.
- Track schema versions.
- Support correction.
- Support deletion.
- Exclude secrets.
- Exclude failed or unverified workflows.

**Proposed implementation files:**

```text
workflow-memory.mjs
workflow-eligibility.mjs
workflow-record.mjs
workflow-repository.mjs
workflow-retriever.mjs
workflow-version-manager.mjs
workflow-retention.mjs
```

**Input:**

- Verified mission result.
- Approved workflow record.
- Provenance.
- Retention classification.

**Output:**

- Stored workflow reference.
- Retrieved workflow records.
- Validation result.

**Dependencies:**

- Mission Commander.
- Verification Engine.
- Persistence infrastructure.
- Security policy.

**Must not:**

- Store unverified workflows as successful.
- Store credentials.
- Override current user instructions.
- Grant execution authorization.

**Unit tests:**

```text
test/unit/workflow-memory/
```

Required tests:

- Workflow eligibility.
- Verified workflow storage.
- Failed workflow rejection.
- Secret exclusion.
- Provenance preservation.
- Schema compatibility.
- Retrieval validation.
- Deletion and retention.

### 6.17 M17 — Agent Coordinator

**Proposed directory:**

```text
src/core/agent-coordinator/
```

**Responsibilities:**

- Assign independent tasks.
- Define task scope.
- Coordinate parallel execution.
- Track agent status.
- Aggregate agent results.
- Detect conflicting outputs.
- Validate combined results.

**Proposed implementation files:**

```text
agent-coordinator.mjs
task-assignment.mjs
agent-session.mjs
parallel-execution.mjs
agent-result-collector.mjs
result-conflict-detector.mjs
combined-result-validator.mjs
```

**Input:**

- Validated execution plan.
- Independent task group.
- Task scopes.
- Permission requirements.
- Resource limits.

**Output:**

- Assignment records.
- Agent results.
- Combined result.
- Conflict report.

**Dependencies:**

- Mission Commander.
- Dependency Manager.
- Tool Router.
- Security Manager.
- Automation Engine.
- Verification Engine.

**Must not:**

- Assign dependent tasks as independent.
- Grant excessive permissions.
- Bypass shared security contracts.
- Treat incomplete parallel results as complete.

**Unit tests:**

```text
test/unit/agent-coordinator/
```

Required tests:

- Task assignment.
- Scope enforcement.
- Parallel execution.
- Dependency restrictions.
- Result aggregation.
- Conflicting result detection.
- Partial agent failure.
- Combined result validation.

### 6.18 M18 — Reporting Engine

**Proposed directory:**

```text
src/core/reporting-engine/
```

**Responsibilities:**

- Prepare Telugu and English reports.
- Explain completed work.
- Report partial completion.
- Explain failures.
- Present verification evidence.
- Explain unavailable capabilities.
- Provide accurate progress updates.

**Proposed implementation files:**

```text
reporting-engine.mjs
progress-reporter.mjs
mission-reporter.mjs
error-explainer.mjs
verification-summary.mjs
language-response-formatter.mjs
```

**Input:**

- Mission result.
- Task results.
- Verification evidence.
- Recovery summary.
- Language preference.

**Output:**

- User-facing report.
- Progress summary.
- Error explanation.
- Evidence references.

**Dependencies:**

- Mission Commander.
- Language Processor.
- Verification Engine.
- Recovery Manager.

**Must not:**

- Convert unverified results into success claims.
- Hide important failures.
- Report simulated work as real execution.

**Unit tests:**

```text
test/unit/reporting-engine/
```

Required tests:

- Telugu reporting.
- English reporting.
- Progress reporting.
- Partial completion reporting.
- Failure explanation.
- Evidence references.
- Unverified result handling.

---

## 7. SHARED CONTRACT IMPLEMENTATION MAPPING

Shared contracts must be implemented separately from module-specific internal logic.

**Proposed location:**

```text
src/contracts/
```

### 7.1 Common Contracts

Proposed files:

```text
src/contracts/common/
    request-envelope.mjs
    response-envelope.mjs
    identifiers.mjs
    timestamps.mjs
    error-contract.mjs
    status-contract.mjs
    evidence-reference.mjs
    correlation-context.mjs
```

These contracts must preserve the common request and response envelope requirements in JARVIS-ARCH-003.

### 7.2 Domain Contracts

| Contract Area | Proposed Location |
|---|---|
| Input | src/contracts/input/ |
| Language | src/contracts/language/ |
| Clarification | src/contracts/clarification/ |
| Intent | src/contracts/intent/ |
| Mission | src/contracts/mission/ |
| Task | src/contracts/task/ |
| Dependency | src/contracts/dependency/ |
| Tool | src/contracts/tool/ |
| Security | src/contracts/security/ |
| Execution | src/contracts/execution/ |
| Observation | src/contracts/observation/ |
| Verification | src/contracts/verification/ |
| Recovery | src/contracts/recovery/ |
| Rollback | src/contracts/rollback/ |
| Memory | src/contracts/memory/ |
| Agent | src/contracts/agent/ |
| Reporting | src/contracts/reporting/ |

### 7.3 Contract Rules

1. Every public operation must have a documented input and output.
2. Required fields must be validated.
3. Unknown critical fields must not be silently invented.
4. Shared identifiers must remain stable throughout the mission.
5. Error information must preserve its original source.
6. Contract versions must be explicit.
7. Compatibility must be checked before reuse.
8. Security context must not be silently discarded.
9. Evidence references must remain traceable.
10. Status namespaces must not be mixed.

### 7.4 Contract Tests

Proposed location:

```text
test/contract/
```

Required coverage:

- Request envelope validation.
- Response envelope validation.
- Identifier consistency.
- Contract version compatibility.
- Status validation.
- Error propagation.
- Evidence reference validation.
- Permission context preservation.
- Serialization and deserialization.
- Invalid contract rejection.

---

## 8. CENTRAL ORCHESTRATION IMPLEMENTATION MAPPING

The 18 modules must operate as one coordinated system.

The proposed orchestration infrastructure is not an additional canonical runtime module.

**Proposed location:**

```text
src/orchestration/
```

Proposed components:

```text
application-runtime/
module-container/
event-dispatcher/
lifecycle-coordinator/
```

### 8.1 Application Runtime

Responsibilities:

- Initialize required modules.
- Load validated configuration.
- Connect module interfaces.
- Manage application lifecycle.
- Report startup failures.
- Prevent incomplete initialization from being reported as ready.

### 8.2 Module Container

Responsibilities:

- Register module implementations.
- Resolve dependencies.
- Inject required interfaces.
- Detect missing dependencies.
- Prevent invalid circular construction.
- Validate module availability.

### 8.3 Event Dispatcher

Responsibilities:

- Dispatch typed events.
- Preserve event identifiers.
- Preserve mission and task context.
- Handle event delivery failures.
- Prevent unauthorized event-triggered execution.

### 8.4 Lifecycle Coordinator

Responsibilities:

- Coordinate startup and shutdown.
- Handle cancellation propagation.
- Manage module readiness.
- Prevent execution against unavailable dependencies.

### 8.5 Orchestration Safety

The orchestration infrastructure must not:

- Become a competing mission-state owner.
- Bypass Security Manager.
- Bypass Dependency Manager.
- Fabricate module results.
- Treat event delivery as successful task execution.

Mission Commander remains the authoritative owner of mission lifecycle state.

---

## 9. MODULE DEPENDENCY IMPLEMENTATION MAP

The following is a high-level dependency map.

```text
Input Interface
      |
      v
Language Processor
      |
      v
Clarification Engine
      |
      v
AI Brain
      |
      v
Mission Commander
      |
      v
Task Planner
      |
      v
Dependency Manager
      |
      +----------------------+
      |                      |
      v                      v
Agent Coordinator       Tool Registry
      |                      |
      +----------+-----------+
                 |
                 v
             Tool Router
                 |
                 v
           Security Manager
                 |
                 v
          Automation Engine
                 |
                 v
              Observer
                 |
                 v
         Verification Engine
                 |
        +--------+---------+
        |                  |
        v                  v
  Recovery Manager    Rollback Manager
        |                  |
        +--------+---------+
                 |
                 v
          Mission Commander
                 |
        +--------+---------+
        |                  |
        v                  v
   Workflow Memory   Reporting Engine
```

This diagram is a conceptual overview.

Actual calls must follow the allowed dependency rules and lifecycle ownership in JARVIS-ARCH-002 and JARVIS-ARCH-003.

### 9.1 Critical Execution Path

```text
Input Interface
    ->
Language Processor
    ->
Clarification Engine
    ->
AI Brain
    ->
Mission Commander
    ->
Task Planner
    ->
Dependency Manager
    ->
Tool Registry
    ->
Tool Router
    ->
Security Manager
    ->
Automation Engine
    ->
Observer
    ->
Verification Engine
    ->
Mission Commander
    ->
Reporting Engine
```

### 9.2 Recovery Path

```text
Execution Failure
    ->
Observer
    ->
Verification Engine
    ->
Recovery Manager
    ->
Tool Router
    ->
Security Manager
    ->
Automation Engine
    ->
Observer
    ->
Verification Engine
    ->
Mission Commander
```

Retry must not bypass routing, authorization, execution, observation, or verification.

### 9.3 Rollback Path

```text
Rollback Requirement
    ->
Rollback Manager
    ->
Tool Router
    ->
Security Manager
    ->
Automation Engine
    ->
Observer
    ->
Verification Engine
    ->
Mission Commander
```

Rollback success must be supported by actual restoration evidence.

### 9.4 Parallel Execution Path

```text
Task Planner
    ->
Dependency Manager
    ->
Agent Coordinator
    ->
Independent Task Assignments
    ->
Shared Tool Router
    ->
Shared Security Manager
    ->
Automation Engine
    ->
Observer
    ->
Verification Engine
    ->
Agent Coordinator
    ->
Mission Commander
```

Parallel tasks must preserve their individual task identifiers, authorization contexts, results, and evidence.

---

## 10. IMPLEMENTATION DEPENDENCY ORDER

Implementation must follow dependency-aware sequencing.

The following order is a proposed build sequence, not proof of implementation completion.

### Stage 1 — Repository and Contract Foundation

1. Inspect repository.
2. Confirm runtime and build system.
3. Confirm existing files and tests.
4. Define common contracts.
5. Define identifiers and envelopes.
6. Define status and error contracts.
7. Establish contract validation tests.

### Stage 2 — Language and Input Foundation

8. Implement Input Interface.
9. Implement Language Processor.
10. Implement Clarification Engine.
11. Implement AI Brain.

### Stage 3 — Mission and Planning Foundation

12. Implement Mission Commander.
13. Implement Task Planner.
14. Implement Dependency Manager.

### Stage 4 — Tool and Security Foundation

15. Implement Tool Registry.
16. Implement Tool Router.
17. Implement Security Manager.

### Stage 5 — Execution and Evidence Foundation

18. Implement Automation Engine.
19. Implement Observer.
20. Implement Verification Engine.

### Stage 6 — Recovery and State Restoration

21. Implement Recovery Manager.
22. Implement Rollback Manager.

### Stage 7 — Coordination and Learning

23. Implement Agent Coordinator.
24. Implement Workflow Memory.

### Stage 8 — User Communication and Integration

25. Implement Reporting Engine.
26. Integrate all modules through orchestration infrastructure.
27. Execute complete integration tests.
28. Execute end-to-end tests.
29. Execute security and recovery tests.
30. Validate the complete application runtime.

A module may require a minimal interface or test double before its full implementation stage.

Such temporary interfaces must be clearly identified and must not be reported as completed production modules.

---

## 11. TEST DIRECTORY AND COVERAGE MAPPING

Every canonical module must have its own unit-test directory.

| Module | Unit Test Directory |
|---|---|
| Input Interface | test/unit/input-interface/ |
| Language Processor | test/unit/language-processor/ |
| Clarification Engine | test/unit/clarification-engine/ |
| AI Brain | test/unit/ai-brain/ |
| Mission Commander | test/unit/mission-commander/ |
| Task Planner | test/unit/task-planner/ |
| Dependency Manager | test/unit/dependency-manager/ |
| Tool Registry | test/unit/tool-registry/ |
| Tool Router | test/unit/tool-router/ |
| Security Manager | test/unit/security-manager/ |
| Automation Engine | test/unit/automation-engine/ |
| Observer | test/unit/observer/ |
| Verification Engine | test/unit/verification-engine/ |
| Recovery Manager | test/unit/recovery-manager/ |
| Rollback Manager | test/unit/rollback-manager/ |
| Workflow Memory | test/unit/workflow-memory/ |
| Agent Coordinator | test/unit/agent-coordinator/ |
| Reporting Engine | test/unit/reporting-engine/ |

### 11.1 Integration Test Areas

Proposed integration test locations:

```text
test/integration/
    input-language/
    language-clarification/
    clarification-brain/
    brain-mission/
    mission-planning/
    planning-dependencies/
    dependency-tool-routing/
    tool-security/
    security-execution/
    execution-observation/
    observation-verification/
    verification-recovery/
    recovery-reexecution/
    rollback-verification/
    agent-coordination/
    memory-eligibility/
    mission-reporting/
```

### 11.2 End-to-End Test Areas

```text
test/end-to-end/
    complete-user-goal/
    clarification-required/
    successful-execution/
    tool-unavailable/
    permission-denied/
    approval-expired/
    execution-timeout/
    verification-failure/
    recovery-success/
    recovery-failure/
    rollback-success/
    rollback-failure/
    parallel-execution/
    partial-completion/
    workflow-memory/
    telugu-reporting/
```

### 11.3 Integration Acceptance Rule

A test must exercise the real module interfaces and relevant dependencies.

Mocks and test doubles may be used for isolated unit tests.

Critical integration acceptance must not rely exclusively on mocks that bypass the actual module boundaries.

---

## 12. CROSS-MODULE INTEGRATION REQUIREMENTS

The system must prove that all modules cooperate correctly.

### 12.1 Identity Preservation

The following identifiers must remain consistent where applicable:

- goal_id
- mission_id
- task_id
- request_id
- execution_id
- plan_id
- tool_id
- approval_id
- permission_request_id
- verification_id
- recovery_id
- rollback_id
- assignment_id
- agent_id
- event_id
- evidence_id
- correlation_id

### 12.2 Context Preservation

Every relevant module handoff must preserve:

- Original user goal.
- Normalized goal.
- User constraints.
- Validated clarification information.
- Relevant assumptions.
- Mission and task identity.
- Permission context.
- Execution context.
- Evidence references.
- Contract version.

### 12.3 Status Separation

The implementation must distinguish:

- Operation status.
- Mission status.
- Task status.
- Execution status.
- Verification status.
- Authorization status.
- Tool availability status.
- Recovery status.
- Rollback status.

A successful operation response must not automatically establish mission success.

### 12.4 Error Propagation

When a module fails:

1. Preserve the original error.
2. Attach the correct identifiers.
3. Preserve relevant execution context.
4. Return a structured error.
5. Prevent false success propagation.
6. Allow the responsible module to classify and handle the failure.
7. Record evidence where available.

### 12.5 Cancellation

Cancellation must propagate through relevant active operations.

A cancellation request must not be reported as completed until the actual cancellation outcome is known.

---

## 13. EXISTING CODE INSPECTION AND PRESERVATION

Before implementing any proposed module:

### 13.1 Repository Inventory

Inspect:

- Existing source files.
- Existing module implementations.
- Existing tests.
- Package configuration.
- Dependencies.
- Build scripts.
- GitHub workflows.
- Existing generated artifacts.
- Existing documentation.

### 13.2 Existing Implementation Classification

Every discovered implementation must be classified as one of:

```text
NOT_FOUND
EXISTS_UNVERIFIED
PARTIALLY_IMPLEMENTED
IMPLEMENTED_TESTS_PENDING
UNIT_TESTED
INTEGRATION_TESTED
VERIFIED
BLOCKED
```

These are implementation-tracking classifications.

They must not be confused with canonical mission or execution status values.

### 13.3 Preservation Rules

1. Do not overwrite existing working code without inspection.
2. Do not delete files merely because they are not in the proposed structure.
3. Do not replace an existing module without understanding its dependencies.
4. Preserve existing tests.
5. Preserve existing public interfaces unless an approved migration is required.
6. Record compatibility issues.
7. Back up files before approved destructive modifications.
8. Keep changes small enough to review and verify.

### 13.4 Existing Code Reuse

If an existing implementation satisfies the required contract:

- Reuse it where appropriate.
- Verify its behavior.
- Add missing contract tests.
- Add missing integration tests.
- Document its actual location.
- Do not create duplicate implementations without a reason.

---

## 14. IMPLEMENTATION EVIDENCE AND STATUS

Implementation progress must be evidence-based.

### 14.1 Required Evidence

For every implemented module, record:

- Module identifier.
- Canonical module name.
- Actual source path.
- Actual public operations.
- Contract version.
- Unit test paths.
- Unit test result.
- Integration test paths.
- Integration test result.
- Security test result where applicable.
- Known limitations.
- Commit reference.
- Verification date.

### 14.2 PASS Criteria

A module may receive implementation PASS only when:

1. Its implementation exists.
2. Its responsibility matches the architecture.
3. Its public contracts are validated.
4. Its required unit tests pass.
5. Its required integration tests pass.
6. Its error handling is verified.
7. Its security boundaries are respected.
8. No unresolved critical failure remains.

### 14.3 FAIL Criteria

A module must remain FAIL or BLOCKED when:

- Required source code is missing.
- Contract validation fails.
- Required tests fail.
- A security boundary is bypassed.
- Required evidence is missing.
- Integration behavior contradicts the architecture.
- The implementation reports unsupported success.

### 14.4 No False Completion

The following do not independently prove implementation completion:

- A documentation file exists.
- A source filename exists.
- A function is declared.
- A test file exists.
- A mock test passes.
- A build succeeds without relevant behavior tests.
- A module works independently but fails in integration.

### 14.5 Evidence Record Template

```json
{
  "module_id": "M01",
  "module_name": "Input Interface",
  "implementation_status": "EXISTS_UNVERIFIED",
  "source_paths": [],
  "contract_version": "1.0.0",
  "unit_test_paths": [],
  "unit_test_result": "NOT_RUN",
  "integration_test_paths": [],
  "integration_test_result": "NOT_RUN",
  "security_test_result": "NOT_APPLICABLE",
  "known_limitations": [],
  "commit_reference": null,
  "verified_at": null
}
```

This is an illustrative evidence record.

It is not an actual implementation result.

---

## 15. GLOBAL INTEGRATION ACCEPTANCE SCENARIOS

The complete system must pass the following scenarios.

### Scenario 1 — Normal User Goal

- Receive a Telugu or English instruction.
- Preserve original input.
- Process language.
- Validate required information.
- Understand intent.
- Create a mission.
- Generate a plan.
- Validate dependencies.
- Route required capabilities.
- Enforce security.
- Execute authorized tasks.
- Observe actual execution.
- Verify results.
- Report the actual outcome.

### Scenario 2 — Missing Information

- Detect missing critical information.
- Ask the minimum useful question.
- Receive the answer.
- Validate the answer.
- Preserve the original goal.
- Continue planning without losing context.

### Scenario 3 — Tool Unavailable

- Identify unavailable capability.
- Do not invent a tool.
- Do not attempt unauthorized execution.
- Return a structured failure.
- Report the limitation accurately.

### Scenario 4 — Permission Denied

- Reject unauthorized execution.
- Preserve the security decision.
- Do not retry by bypassing authorization.
- Report the denial accurately.

### Scenario 5 — Execution Timeout

- Record timeout.
- Check actual state before retry.
- Evaluate idempotency.
- Revalidate routing and authorization.
- Retry only when safe and permitted.

### Scenario 6 — Verification Failure

- Do not report success.
- Preserve evidence gaps.
- Return the failure to the appropriate owner.
- Evaluate recovery eligibility.

### Scenario 7 — Recovery

- Classify the failure.
- Evaluate retry safety.
- Re-enter Tool Router.
- Re-enter Security Manager.
- Execute only authorized recovery.
- Observe and verify the result.

### Scenario 8 — Rollback

- Validate checkpoint.
- Validate rollback eligibility.
- Obtain required authorization.
- Perform supported restoration.
- Observe restored state.
- Verify restoration.
- Report actual outcome.

### Scenario 9 — Parallel Execution

- Identify independent tasks.
- Respect dependency order.
- Assign limited task scopes.
- Preserve individual task identities.
- Coordinate shared security and execution contracts.
- Aggregate actual results.
- Detect conflicting results.
- Verify combined results.

### Scenario 10 — Workflow Memory

- Accept only eligible verified workflow information.
- Preserve provenance.
- Exclude secrets.
- Validate compatibility before reuse.
- Never use memory to override current user instructions.

### Scenario 11 — Partial Completion

- Preserve completed task results.
- Identify failed and unresolved tasks.
- Do not declare complete mission success.
- Report partial completion clearly.

### Scenario 12 — Telugu and English Reporting

- Preserve actual mission state.
- Use the requested language.
- Explain failures clearly.
- Include evidence references where applicable.
- Never claim work that did not happen.

---

## 16. IMPLEMENTATION QUALITY GATES

Implementation must pass these gates in order.

| Gate | Requirement |
|---|---|
| G01 | Repository inventory completed |
| G02 | Runtime and build system confirmed |
| G03 | Shared contracts validated |
| G04 | Module boundaries validated |
| G05 | Unit tests pass |
| G06 | Contract tests pass |
| G07 | Integration tests pass |
| G08 | Security tests pass |
| G09 | Recovery and rollback tests pass |
| G10 | Concurrency tests pass |
| G11 | End-to-end tests pass |
| G12 | Regression tests pass |
| G13 | Evidence records complete |
| G14 | Complete application integration verified |

A later gate must not be marked PASS when a required earlier gate is unresolved.

---

## 17. IMPLEMENTATION TRACKING TABLE

The following table is an initial tracking template.

All implementation statuses begin as NOT VERIFIED until supported by evidence.

| Module ID | Module | Implementation Status |
|---|---|---|
| M01 | Input Interface | NOT VERIFIED |
| M02 | Language Processor | NOT VERIFIED |
| M03 | Clarification Engine | NOT VERIFIED |
| M04 | AI Brain | NOT VERIFIED |
| M05 | Mission Commander | NOT VERIFIED |
| M06 | Task Planner | NOT VERIFIED |
| M07 | Dependency Manager | NOT VERIFIED |
| M08 | Tool Registry | NOT VERIFIED |
| M09 | Tool Router | NOT VERIFIED |
| M10 | Security Manager | NOT VERIFIED |
| M11 | Automation Engine | NOT VERIFIED |
| M12 | Observer | NOT VERIFIED |
| M13 | Verification Engine | NOT VERIFIED |
| M14 | Recovery Manager | NOT VERIFIED |
| M15 | Rollback Manager | NOT VERIFIED |
| M16 | Workflow Memory | NOT VERIFIED |
| M17 | Agent Coordinator | NOT VERIFIED |
| M18 | Reporting Engine | NOT VERIFIED |

This table must be updated only after repository inspection and relevant test execution.

---

## 18. CHANGE MANAGEMENT

Any change affecting the following must trigger architecture impact review:

- Canonical module names.
- Module responsibilities.
- Public interfaces.
- Contract schemas.
- Dependency boundaries.
- Security authorization.
- Mission lifecycle ownership.
- Execution flow.
- Verification rules.
- Recovery behavior.
- Rollback behavior.
- Workflow Memory eligibility.
- Parallel execution rules.

A change must identify:

1. The affected module.
2. The affected contract.
3. The affected dependent modules.
4. The affected tests.
5. The security impact.
6. The migration requirements.
7. The documentation that must be updated.

No implementation change may silently create a competing module owner.

---

## 19. DEFINITION OF DONE

This mapping document is considered complete when:

- All 18 canonical modules are mapped.
- Proposed module directories are defined.
- Responsibilities are documented.
- Inputs and outputs are mapped.
- Dependencies are identified.
- Shared contract locations are defined.
- Unit test locations are mapped.
- Integration test areas are mapped.
- Implementation order is documented.
- Existing code preservation rules are defined.
- Evidence requirements are documented.
- Integration acceptance scenarios are defined.
- Architecture consistency is maintained.

The implementation of the actual 18 modules is a separate activity.

This document does not mark any module as implemented or verified.

---

## 20. NEXT IMPLEMENTATION ACTIVITY

After this document is reviewed and saved, the next proposed activity is:

**Step 2.1.7.3 — Repository Folder Architecture**

The next activity will:

1. Inspect the actual repository.
2. Compare the current tree with this proposed structure.
3. Identify existing folders and files.
4. Identify missing folders.
5. Identify reusable existing implementations.
6. Confirm the actual runtime and build system.
7. Produce a repository-specific folder creation plan.
8. Avoid overwriting existing work.
9. Define verification checks for the approved structure.

No source-code implementation should be assumed from this mapping alone.

---

## 21. DOCUMENT STATUS

**Document ID:** JARVIS-ARCH-007  
**Version:** 1.0.0  
**Status:** Proposed Implementation Mapping  
**Canonical Modules Mapped:** 18  
**Implementation Status:** Not yet verified  
**Repository Structure:** Proposed; actual structure requires inspection  
**Next Planned Activity:** Step 2.1.7.3 — Repository Folder Architecture

---

## 22. ARCHITECTURAL CONSISTENCY STATEMENT

This document follows the architecture defined in JARVIS-ARCH-001 through JARVIS-ARCH-006.

The 18 canonical modules remain the only canonical runtime modules.

Orchestration infrastructure, adapters, contracts, repositories, tests, and development utilities support these modules without creating additional competing runtime module ownership.

The complete JARVIS system must be verified as one integrated system.

Independent module success is not sufficient when cross-module integration fails.

Every claimed implementation result must be supported by actual repository and test evidence.
