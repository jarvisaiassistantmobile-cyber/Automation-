
# JARVIS REPOSITORY FOLDER ARCHITECTURE

**Document ID:** JARVIS-ARCH-008  
**Document Version:** 1.0.0  
**Document Type:** Repository Architecture Specification  
**Status:** Proposed Repository Architecture  
**Canonical Runtime Module Count:** 18  
**Parent Documents:**
- 01-JARVIS-MASTER-VISION.md
- 02-SYSTEM-BOUNDARIES-AND-DECISIONS.md
- 03-MODULE-INTERFACES-AND-DATA-CONTRACTS.md
- 04-SECURITY-PRINCIPLES-AND-PERMISSION-MODEL.md
- 05-TESTING-AND-QUALITY-STRATEGY.md
- 06-LANGUAGE-PIPELINE-IMPLEMENTATION-SPECIFICATION.md
- 07-MODULE-IMPLEMENTATION-MAPPING.md

---

## 1. PURPOSE

This document defines the proposed physical repository folder architecture for the JARVIS project.

Its purpose is to establish a clear and scalable structure for:

- The 18 canonical runtime modules.
- Shared data contracts.
- Central orchestration.
- Tool and platform adapters.
- Security infrastructure.
- Persistence and configuration.
- Unit tests.
- Contract tests.
- Integration tests.
- End-to-end tests.
- Security and recovery tests.
- Development scripts.
- Documentation.
- Implementation evidence.

The folder architecture must support the complete JARVIS system as one integrated application.

It must prevent:

- Duplicate module implementations.
- Uncontrolled cross-module dependencies.
- Circular dependencies.
- Mixed responsibilities.
- Direct execution outside security controls.
- Unverified module integration.
- Accidental overwriting of existing working code.

This document defines a proposed repository structure.

It does not claim that the proposed directories or files already exist.

---

## 2. CURRENT REPOSITORY BASELINE

### 2.1 Repository Identity

Repository:

`jarvisaiassistantmobile-cyber/Automation-`

Primary branch:

`main`

### 2.2 Verified Existing Structure

The current repository inventory contains:

```text
Automation-/
├── README.md
└── ocs/
    ├── 01-JARVIS-MASTER-VISION.md
    ├── 02-SYSTEM-BOUNDARIES-AND-DECISIONS.md
    ├── 03-MODULE-INTERFACES-AND-DATA-CONTRACTS.md
    ├── 04-SECURITY-PRINCIPLES-AND-PERMISSION-MODEL.md
    ├── 05-TESTING-AND-QUALITY-STRATEGY.md
    ├── 06-LANGUAGE-PIPELINE-IMPLEMENTATION-SPECIFICATION.md
    └── 07-MODULE-IMPLEMENTATION-MAPPING.md
```

### 2.3 Current Implementation Status

The verified repository inventory establishes that the architecture documentation exists.

The following implementation components were not present in the inspected repository tree:

- `src/`
- `test/`
- `scripts/`
- `docs/`
- `package.json`
- Runtime application entry point.
- Module implementation directories.
- Automated test directories.
- Repository CI workflow files.

This is a repository inventory observation, not a claim that no related code exists anywhere outside this repository.

### 2.4 Baseline Rules

1. Preserve all seven existing architecture documents.
2. Preserve the existing README.
3. Do not overwrite existing source files.
4. Do not assume a runtime language without checking the repository and project requirements.
5. Do not create placeholder implementations and report them as completed modules.
6. Do not mark any implementation as PASS without evidence.
7. Recheck the repository before every structural change.

---

## 3. ARCHITECTURAL DESIGN PRINCIPLES

### 3.1 Single Responsibility

Every directory must have a clearly defined responsibility.

A directory must not become a location for unrelated functionality.

### 3.2 Canonical Module Ownership

The architecture contains exactly 18 canonical runtime modules.

Each canonical module must have one authoritative implementation owner.

Internal helper files, adapters, repositories, interfaces, and test utilities do not become additional canonical runtime modules.

### 3.3 Contract-First Communication

Modules must communicate through documented shared contracts.

Direct access to another module's private internal files must not become the normal integration mechanism.

### 3.4 Security by Structure

Security-sensitive operations must follow the Security Manager boundary.

No directory arrangement or convenience import may create an alternative execution path that bypasses required authorization.

### 3.5 Testability

The repository must make it possible to test:

- Each module independently.
- Shared contracts independently.
- Real module integration.
- Complete user workflows.
- Failure and recovery behavior.
- Security enforcement.
- Parallel execution.
- Android-specific behavior.

### 3.6 Incremental Construction

The repository must be built in small, reviewable stages.

Creating a directory does not mean its module is implemented.

Creating a source file does not mean its behavior is correct.

Creating a test file does not mean the test has passed.

---

## 4. PROPOSED ROOT DIRECTORY STRUCTURE

The following is the target logical structure.

```text
Automation-/
│
├── README.md
│
├── ocs/
│
├── src/
│
├── test/
│
├── scripts/
│
├── docs/
│
├── config/
│
├── .github/
│   └── workflows/
│
├── .gitignore
│
└── package.json
```

### 4.1 Root Directory Responsibilities

| Path | Responsibility |
|---|---|
| `README.md` | Project introduction and development instructions |
| `ocs/` | Authoritative architecture specifications |
| `src/` | Application and module source code |
| `test/` | Automated tests |
| `scripts/` | Development and validation utilities |
| `docs/` | Implementation and operational documentation |
| `config/` | Non-secret configuration definitions |
| `.github/workflows/` | Automated repository quality workflows |
| `.gitignore` | Exclude generated and sensitive local files |
| `package.json` | Runtime and development scripts, if Node.js is confirmed |

The proposed root structure must be adapted if repository inspection confirms a different approved runtime or build system.

---

## 5. SOURCE DIRECTORY ARCHITECTURE

The proposed source root is:

```text
src/
```

It contains canonical module implementations and supporting infrastructure.

Proposed structure:

```text
src/
│
├── core/
│
├── contracts/
│
├── orchestration/
│
├── adapters/
│
├── infrastructure/
│
└── index/
```

### 5.1 `src/core/`

Purpose:

Contains the 18 canonical runtime module implementations.

Each module owns its internal behavior and public interface.

### 5.2 `src/contracts/`

Purpose:

Contains shared request, response, event, identifier, status, error, and domain data contracts.

Contracts must be independent of private implementation details.

### 5.3 `src/orchestration/`

Purpose:

Contains supporting infrastructure for module initialization, dependency injection, lifecycle coordination, and controlled event dispatch.

This directory does not introduce an additional canonical runtime module.

### 5.4 `src/adapters/`

Purpose:

Connects approved external services and platform capabilities to JARVIS contracts.

Adapters must not independently grant authorization.

### 5.5 `src/infrastructure/`

Purpose:

Contains reusable technical infrastructure such as configuration loading, logging, persistence support, time handling, and observability utilities.

Infrastructure must not take ownership of mission lifecycle state.

### 5.6 `src/index/`

Purpose:

Contains the application entry point and controlled application bootstrap.

The entry point must initialize the application through the approved runtime and dependency configuration.

---

## 6. CANONICAL MODULE DIRECTORY STRUCTURE

Each canonical module receives one dedicated directory.

```text
src/core/
│
├── input-interface/
├── language-processor/
├── clarification-engine/
├── ai-brain/
├── mission-commander/
├── task-planner/
├── dependency-manager/
├── tool-registry/
├── tool-router/
├── security-manager/
├── automation-engine/
├── observer/
├── verification-engine/
├── recovery-manager/
├── rollback-manager/
├── workflow-memory/
├── agent-coordinator/
└── reporting-engine/
```

### 6.1 Standard Internal Organization

Where appropriate, a module may use this internal structure:

```text
module-name/
│
├── module-name.mjs
├── operations/
├── validators/
├── models/
├── services/
├── errors/
└── index.mjs
```

Not every module must contain all these directories.

Create only the internal structure required by the actual implementation.

### 6.2 Public Entry Point

Each module must expose a controlled public interface.

Example:

```text
src/core/input-interface/index.mjs
```

The public interface should expose supported operations without exposing unnecessary internal implementation details.

### 6.3 Private Internal Files

Internal files should be imported through the owning module's implementation.

Other modules should use documented public interfaces and contracts.

### 6.4 Module Ownership

The following ownership must remain authoritative:

| Module | Owned State or Responsibility |
|---|---|
| Input Interface | Input records |
| Language Processor | Language processing results |
| Clarification Engine | Clarification state |
| AI Brain | Intent and reasoning output |
| Mission Commander | Mission lifecycle state |
| Task Planner | Execution plans and task definitions |
| Dependency Manager | Dependency graph and execution ordering |
| Tool Registry | Tool definitions and availability records |
| Tool Router | Routing decisions |
| Security Manager | Authorization decisions |
| Automation Engine | Execution records |
| Observer | Observation records and evidence collection |
| Verification Engine | Verification reports |
| Recovery Manager | Recovery decisions and records |
| Rollback Manager | Checkpoints and rollback records |
| Workflow Memory | Eligible workflow records |
| Agent Coordinator | Parallel assignments and aggregated results |
| Reporting Engine | User-facing reports |

No other directory may silently take ownership of these states.

---

## 7. SHARED CONTRACT DIRECTORY STRUCTURE

Proposed location:

```text
src/contracts/
│
├── common/
├── input/
├── language/
├── clarification/
├── intent/
├── mission/
├── task/
├── dependency/
├── tool/
├── security/
├── execution/
├── observation/
├── verification/
├── recovery/
├── rollback/
├── memory/
├── agent/
└── reporting/
```

### 7.1 Common Contracts

Proposed files:

```text
src/contracts/common/
│
├── request-envelope.mjs
├── response-envelope.mjs
├── identifiers.mjs
├── timestamps.mjs
├── status-contract.mjs
├── error-contract.mjs
├── evidence-reference.mjs
├── correlation-context.mjs
└── contract-version.mjs
```

### 7.2 Domain Contract Rules

Each domain directory must contain only contracts related to its domain.

For example:

```text
src/contracts/mission/
│
├── mission-record.mjs
├── mission-status.mjs
├── mission-event.mjs
└── mission-result.mjs
```

This is a proposed example.

Actual files must follow the approved schemas in JARVIS-ARCH-003.

### 7.3 Contract Validation

Shared contract validation must check:

- Required fields.
- Data types.
- Identifier formats.
- Contract versions.
- Status values.
- Error structure.
- Evidence references.
- Security context.
- Serialization compatibility.

### 7.4 Contract Ownership

A module may own its domain behavior, but shared contract definitions must remain in the designated contract location.

Avoid duplicate schemas with slightly different meanings.

---

## 8. ORCHESTRATION DIRECTORY STRUCTURE

Proposed location:

```text
src/orchestration/
│
├── application-runtime/
├── module-container/
├── dependency-injection/
├── event-dispatcher/
├── lifecycle-coordinator/
└── startup-validation/
```

### 8.1 Application Runtime

Responsibilities:

- Initialize application components.
- Load required configuration.
- Coordinate application startup.
- Report initialization failures.
- Manage application shutdown.

### 8.2 Module Container

Responsibilities:

- Register module implementations.
- Resolve dependencies.
- Inject approved interfaces.
- Detect missing dependencies.
- Prevent invalid circular construction.

### 8.3 Dependency Injection

Responsibilities:

- Provide explicit dependencies.
- Avoid uncontrolled global state.
- Support test substitution.
- Keep module construction deterministic.

### 8.4 Event Dispatcher

Responsibilities:

- Dispatch documented events.
- Preserve event identifiers.
- Preserve mission and task context.
- Handle delivery failures.
- Prevent event-driven security bypass.

### 8.5 Lifecycle Coordinator

Responsibilities:

- Coordinate startup and shutdown.
- Propagate cancellation.
- Track module readiness.
- Prevent operations against unavailable modules.

### 8.6 Startup Validation

The application must not report itself as ready when required modules, contracts, or security dependencies are unavailable.

---

## 9. ADAPTER DIRECTORY STRUCTURE

Proposed location:

```text
src/adapters/
│
├── ai/
├── tools/
├── storage/
├── voice/
├── android/
└── network/
```

### 9.1 AI Adapters

Responsibilities:

- Connect approved AI providers.
- Translate provider-specific requests and responses.
- Handle provider failures.
- Protect API credentials.
- Apply configured timeouts and limits.

AI adapters must not independently authorize external actions.

### 9.2 Tool Adapters

Responsibilities:

- Connect approved tools to Automation Engine interfaces.
- Validate adapter inputs.
- Return structured results.
- Preserve execution identifiers.
- Report actual errors.

### 9.3 Storage Adapters

Responsibilities:

- Connect persistence systems.
- Validate stored records.
- Preserve schema versions.
- Support approved retention and deletion operations.

### 9.4 Voice Adapters

Responsibilities:

- Connect speech input and output capabilities.
- Support supported language processing.
- Return structured voice events.
- Handle unavailable microphone or speech services.

### 9.5 Android Adapters

Responsibilities:

- Connect approved Android platform capabilities.
- Handle platform permissions.
- Respect Android application lifecycle.
- Support approved accessibility and interaction interfaces.
- Report unsupported platform operations.

Android adapters must not bypass Security Manager or platform permission requirements.

### 9.6 Network Adapters

Responsibilities:

- Handle approved network requests.
- Apply configured timeouts.
- Validate remote responses.
- Avoid exposing secrets.
- Report connectivity failures.

---

## 10. INFRASTRUCTURE DIRECTORY STRUCTURE

Proposed location:

```text
src/infrastructure/
│
├── configuration/
├── logging/
├── persistence/
├── clock/
├── observability/
├── identifiers/
└── error-handling/
```

### 10.1 Configuration

Contains:

- Configuration schemas.
- Configuration loading.
- Default non-secret settings.
- Configuration validation.

Secrets must not be stored in committed configuration files.

### 10.2 Logging

Contains:

- Structured logging.
- Log-level configuration.
- Correlation metadata.
- Sensitive-data redaction.

### 10.3 Persistence

Contains:

- Storage interfaces.
- Transaction support where applicable.
- Data serialization.
- Schema migration support.

### 10.4 Clock

Provides controlled time interfaces for deterministic testing and timestamp generation.

### 10.5 Observability

Contains supporting metrics and diagnostic interfaces.

It must not replace the Observer's responsibility for execution observation.

### 10.6 Identifiers

Provides approved identifier-generation utilities.

Identifier ownership and lifecycle must still follow shared contracts.

### 10.7 Error Handling

Provides reusable error utilities without replacing each module's responsibility for classifying its own domain failures.

---

## 11. TEST DIRECTORY ARCHITECTURE

Proposed root:

```text
test/
│
├── unit/
├── contract/
├── integration/
├── end-to-end/
├── security/
├── recovery/
├── concurrency/
├── regression/
└── fixtures/
```

### 11.1 Unit Tests

Each of the 18 canonical modules must have an independent unit-test directory.

```text
test/unit/
│
├── input-interface/
├── language-processor/
├── clarification-engine/
├── ai-brain/
├── mission-commander/
├── task-planner/
├── dependency-manager/
├── tool-registry/
├── tool-router/
├── security-manager/
├── automation-engine/
├── observer/
├── verification-engine/
├── recovery-manager/
├── rollback-manager/
├── workflow-memory/
├── agent-coordinator/
└── reporting-engine/
```

### 11.2 Contract Tests

```text
test/contract/
```

Must verify:

- Request envelopes.
- Response envelopes.
- Shared identifiers.
- Domain schemas.
- Status contracts.
- Error contracts.
- Version compatibility.
- Evidence references.
- Security context.

### 11.3 Integration Tests

```text
test/integration/
```

Must verify real module handoffs and dependency behavior.

### 11.4 End-to-End Tests

```text
test/end-to-end/
```

Must verify complete user goals from input through final reporting.

### 11.5 Security Tests

```text
test/security/
```

Must verify:

- Default deny.
- Least privilege.
- Approval validation.
- Expired approval rejection.
- Revoked approval rejection.
- Prompt injection resistance.
- Secret protection.
- Unauthorized execution rejection.

### 11.6 Recovery Tests

```text
test/recovery/
```

Must verify:

- Failure classification.
- Safe retry.
- Unsafe retry prevention.
- Recovery authorization.
- Recovery verification.
- Rollback eligibility.
- Restored-state verification.

### 11.7 Concurrency Tests

```text
test/concurrency/
```

Must verify:

- Independent parallel tasks.
- Shared resource limits.
- Dependency enforcement.
- Result aggregation.
- Cancellation propagation.
- Parallel failure handling.

### 11.8 Regression Tests

```text
test/regression/
```

Must protect previously verified behavior against unintended changes.

### 11.9 Fixtures

```text
test/fixtures/
```

Contains controlled test data.

Fixtures must not contain real credentials, private user information, or uncontrolled production data.

---

## 12. SCRIPTS DIRECTORY ARCHITECTURE

Proposed location:

```text
scripts/
│
├── validation/
├── test/
├── reporting/
├── repository/
└── development/
```

### 12.1 Validation Scripts

Responsibilities:

- Validate repository structure.
- Validate required files.
- Validate module registry consistency.
- Validate contract references.
- Detect forbidden files or secret patterns where appropriate.

### 12.2 Test Scripts

Responsibilities:

- Run unit tests.
- Run contract tests.
- Run integration tests.
- Run selected regression suites.

### 12.3 Reporting Scripts

Responsibilities:

- Generate test summaries.
- Produce evidence indexes.
- Summarize validation results.

### 12.4 Repository Scripts

Responsibilities:

- Inspect repository structure.
- Detect missing expected paths.
- Report unexpected changes.

### 12.5 Development Scripts

Responsibilities:

- Support repeatable development tasks.
- Avoid destructive operations by default.
- Require explicit confirmation for risky actions.

Scripts must not silently overwrite existing source files.

---

## 13. DOCUMENTATION DIRECTORY ARCHITECTURE

Proposed location:

```text
docs/
│
├── development/
├── decisions/
├── implementation/
├── testing/
├── security/
└── evidence/
```

### 13.1 Development

Contains practical development instructions.

### 13.2 Decisions

Contains approved technical decision records and change history.

Architecture decisions must remain consistent with JARVIS-ARCH-002.

### 13.3 Implementation

Contains implementation-specific explanations that do not replace authoritative architecture specifications.

### 13.4 Testing

Contains test execution instructions and test environment documentation.

### 13.5 Security

Contains operational security instructions and approved security procedures.

### 13.6 Evidence

Contains indexes and references to implementation and verification evidence.

Do not commit secrets, private user data, or sensitive execution logs.

---

## 14. CONFIGURATION AND SECRET MANAGEMENT

Proposed location:

```text
config/
```

Configuration must be separated into:

1. Non-secret defaults.
2. Environment-specific configuration.
3. Runtime configuration.
4. Secret references.

### 14.1 Secret Rules

- Never commit API keys.
- Never commit passwords.
- Never commit access tokens.
- Never store private credentials in test fixtures.
- Do not expose secrets in logs.
- Do not include secrets in error messages.
- Do not place secrets in architecture documents.

### 14.2 Runtime Configuration

Runtime configuration must be validated before dependent modules start.

Missing required configuration must produce a clear startup failure.

### 14.3 Android Configuration

Android-specific permissions and platform configuration must be documented separately from general application configuration.

Actual Android permission declarations must be implemented and tested in the appropriate Android project structure after the runtime and build system are confirmed.

---

## 15. GITHUB WORKFLOW DIRECTORY

Proposed location:

```text
.github/
└── workflows/
```

Automated workflows may validate:

- Repository structure.
- Formatting.
- Static analysis.
- Unit tests.
- Contract tests.
- Integration tests.
- Security checks.
- Regression tests.

### 15.1 Workflow Safety

CI workflows must not:

- Expose secrets.
- Automatically publish unverified artifacts.
- Claim tests passed when tests were skipped.
- Ignore critical failures.
- Perform destructive repository operations without authorization.

### 15.2 Quality Gate

A workflow must return a failed result when a required quality check fails.

A skipped test must not be reported as PASS.

### 15.3 Runtime Compatibility

Workflow commands must match the actual confirmed project runtime.

Do not add Node.js commands to the project until Node.js is selected and confirmed as the approved runtime for this repository.

---

## 16. MODULE-TO-DIRECTORY OWNERSHIP MAP

| Module | Source Directory | Unit Test Directory |
|---|---|---|
| M01 Input Interface | src/core/input-interface/ | test/unit/input-interface/ |
| M02 Language Processor | src/core/language-processor/ | test/unit/language-processor/ |
| M03 Clarification Engine | src/core/clarification-engine/ | test/unit/clarification-engine/ |
| M04 AI Brain | src/core/ai-brain/ | test/unit/ai-brain/ |
| M05 Mission Commander | src/core/mission-commander/ | test/unit/mission-commander/ |
| M06 Task Planner | src/core/task-planner/ | test/unit/task-planner/ |
| M07 Dependency Manager | src/core/dependency-manager/ | test/unit/dependency-manager/ |
| M08 Tool Registry | src/core/tool-registry/ | test/unit/tool-registry/ |
| M09 Tool Router | src/core/tool-router/ | test/unit/tool-router/ |
| M10 Security Manager | src/core/security-manager/ | test/unit/security-manager/ |
| M11 Automation Engine | src/core/automation-engine/ | test/unit/automation-engine/ |
| M12 Observer | src/core/observer/ | test/unit/observer/ |
| M13 Verification Engine | src/core/verification-engine/ | test/unit/verification-engine/ |
| M14 Recovery Manager | src/core/recovery-manager/ | test/unit/recovery-manager/ |
| M15 Rollback Manager | src/core/rollback-manager/ | test/unit/rollback-manager/ |
| M16 Workflow Memory | src/core/workflow-memory/ | test/unit/workflow-memory/ |
| M17 Agent Coordinator | src/core/agent-coordinator/ | test/unit/agent-coordinator/ |
| M18 Reporting Engine | src/core/reporting-engine/ | test/unit/reporting-engine/ |

This table defines proposed ownership paths.

It does not establish that the directories or implementations exist.

---

## 17. DEPENDENCY AND IMPORT RULES

### 17.1 Allowed General Dependencies

Modules may depend on:

- Their documented shared contracts.
- Approved infrastructure interfaces.
- Explicitly permitted public interfaces of other modules.
- Approved adapters through controlled interfaces.

### 17.2 Restricted Dependencies

The following must be prevented:

- Input Interface directly importing Automation Engine internals.
- Task Planner directly executing tools.
- Dependency Manager bypassing Security Manager.
- Tool Registry authorizing execution.
- Tool Router directly executing tools.
- Automation Engine bypassing Security Manager.
- Workflow Memory granting execution authority.
- Reporting Engine changing mission lifecycle state.
- Agent Coordinator bypassing shared security contracts.

### 17.3 Circular Dependencies

Circular module dependencies must be rejected or redesigned.

Use:

- Shared contracts.
- Explicit interfaces.
- Dependency injection.
- Event contracts where appropriate.

Do not solve circular dependencies through uncontrolled global state.

### 17.4 Dependency Validation

Repository validation must identify:

- Missing module dependencies.
- Invalid imports.
- Circular dependencies.
- Duplicate public interfaces.
- Unauthorized cross-module access.

---

## 18. REPOSITORY STRUCTURE CREATION ORDER

The repository must not be created all at once without inspection.

Use the following controlled sequence.

### Stage 1 — Baseline Protection

1. Verify current branch.
2. Inspect complete repository tree.
3. Confirm all existing documentation.
4. Record existing file paths.
5. Confirm no unreviewed destructive changes.

### Stage 2 — Runtime Confirmation

6. Confirm the intended runtime.
7. Confirm the build system.
8. Confirm the test framework.
9. Confirm the application entry-point strategy.
10. Confirm platform-specific project requirements.

### Stage 3 — Foundation Directories

11. Create only approved root directories.
12. Create shared contract directories.
13. Create test foundation directories.
14. Create configuration and script directories where required.

### Stage 4 — Module Directories

15. Create the 18 canonical module directories.
16. Confirm exact canonical names.
17. Confirm module ownership.
18. Confirm no duplicate module directory exists.

### Stage 5 — Orchestration and Adapters

19. Create approved orchestration directories.
20. Create adapter directories.
21. Create infrastructure directories.
22. Validate dependency boundaries.

### Stage 6 — Validation

23. Run repository structure checks.
24. Run import and dependency checks when source code exists.
25. Run contract checks when contracts exist.
26. Confirm existing documentation remains unchanged.
27. Record evidence.

Creating the folder structure alone does not complete module implementation.

---

## 19. REPOSITORY VALIDATION REQUIREMENTS

A repository structure validation process must check the following.

### 19.1 Required Paths

- `ocs/`
- `src/` when implementation foundation is approved.
- `src/core/` when module foundation is approved.
- `src/contracts/` when contract foundation is approved.
- `test/` when test foundation is approved.

### 19.2 Canonical Module Count

The canonical module registry must contain exactly 18 modules.

### 19.3 Duplicate Detection

Validation must detect:

- Duplicate module names.
- Duplicate module ownership.
- Conflicting public entry points.
- Duplicate contract definitions.

### 19.4 Documentation Preservation

The following existing files must remain available:

```text
ocs/01-JARVIS-MASTER-VISION.md
ocs/02-SYSTEM-BOUNDARIES-AND-DECISIONS.md
ocs/03-MODULE-INTERFACES-AND-DATA-CONTRACTS.md
ocs/04-SECURITY-PRINCIPLES-AND-PERMISSION-MODEL.md
ocs/05-TESTING-AND-QUALITY-STRATEGY.md
ocs/06-LANGUAGE-PIPELINE-IMPLEMENTATION-SPECIFICATION.md
ocs/07-MODULE-IMPLEMENTATION-MAPPING.md
```

### 19.5 Validation Result

Each validation must return:

- PASS.
- FAIL.
- BLOCKED.
- NOT RUN.

A check that was not executed must not be reported as PASS.

---

## 20. CHANGE AND MIGRATION MANAGEMENT

Any approved repository structure change must be reviewed for impact.

Before moving or renaming an existing file:

1. Identify its current path.
2. Identify its references.
3. Identify its imports.
4. Identify tests that depend on it.
5. Identify documentation references.
6. Determine migration requirements.
7. Preserve existing behavior.
8. Run affected tests.
9. Record the change.

Do not delete an existing file merely because a proposed structure uses a different path.

A migration must preserve the relevant contract and behavior.

---

## 21. DEFINITION OF DONE

This repository architecture document is complete when:

- The existing repository baseline is documented.
- The proposed root structure is defined.
- The source directory architecture is defined.
- All 18 module directories are mapped.
- Shared contracts are mapped.
- Orchestration infrastructure is mapped.
- Adapter boundaries are defined.
- Infrastructure responsibilities are defined.
- Test directories are mapped.
- Configuration and secret rules are defined.
- GitHub workflow responsibilities are defined.
- Dependency rules are documented.
- Creation order is documented.
- Validation requirements are documented.
- Existing code preservation rules are documented.
- Architecture consistency is maintained.

The actual repository folder creation is a separate implementation activity.

This document does not claim that the proposed structure has already been created.

---

## 22. NEXT IMPLEMENTATION ACTIVITY

After this document is saved and reviewed, the next activity is:

**Step 2.1.7.4 — Central Orchestration Design**

The next document must define:

1. Application startup sequence.
2. Module registration.
3. Dependency injection.
4. Module initialization order.
5. Module readiness checks.
6. Central orchestration boundaries.
7. Mission lifecycle coordination.
8. Event dispatch rules.
9. Cancellation propagation.
10. Error propagation.
11. Security enforcement at orchestration boundaries.
12. Shutdown behavior.
13. Integration failure handling.
14. Orchestration testing.
15. Complete-system acceptance criteria.

The orchestration infrastructure must support the 18 canonical modules without becoming a competing mission-state owner.

---

## 23. DOCUMENT STATUS

**Document ID:** JARVIS-ARCH-008  
**Version:** 1.0.0  
**Status:** Proposed Repository Architecture  
**Canonical Runtime Modules:** 18  
**Existing Repository Baseline:** Documentation-only structure confirmed during inspection  
**Target Source Structure:** Proposed  
**Target Test Structure:** Proposed  
**Actual Folder Creation:** Not yet verified  
**Implementation Status:** Not yet verified  
**Next Planned Activity:** Step 2.1.7.4 — Central Orchestration Design

---

## 24. ARCHITECTURAL CONSISTENCY STATEMENT

This document follows JARVIS-ARCH-001 through JARVIS-ARCH-007.

It preserves the 18 canonical runtime modules and their established responsibilities.

It does not introduce additional canonical runtime modules.

Shared contracts, orchestration infrastructure, adapters, persistence, configuration, scripts, and tests are supporting implementation structures.

Mission Commander remains the authoritative owner of mission lifecycle state.

Security Manager remains the authoritative security and authorization boundary.

Verification Engine remains responsible for verifying actual outcomes.

Recovery Manager remains responsible for failure classification and recovery coordination.

Rollback Manager remains responsible for supported state restoration.

Workflow Memory may store only eligible verified workflow knowledge.

The complete JARVIS application must be tested as one integrated system.

A proposed directory structure is not proof of working software.

All implementation and verification claims must be supported by actual repository and test evidence.

---

**END OF JARVIS REPOSITORY FOLDER ARCHITECTURE**
