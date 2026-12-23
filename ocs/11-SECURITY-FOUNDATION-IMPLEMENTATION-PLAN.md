JARVIS SECURITY FOUNDATION IMPLEMENTATION PLAN

Document ID: JARVIS-ARCH-011
Document Version: 1.0.0
Document Type: Security Foundation Implementation Strategy
Status: Proposed Implementation Plan
Canonical Runtime Module Count: 18

Parent Documents:

- 01-JARVIS-MASTER-VISION.md
- 02-SYSTEM-BOUNDARIES-AND-DECISIONS.md
- 03-MODULE-INTERFACES-AND-DATA-CONTRACTS.md
- 04-SECURITY-PRINCIPLES-AND-PERMISSION-MODEL.md
- 05-TESTING-AND-QUALITY-STRATEGY.md
- 06-LANGUAGE-PIPELINE-IMPLEMENTATION-SPECIFICATION.md
- 07-MODULE-IMPLEMENTATION-MAPPING.md
- 08-REPOSITORY-FOLDER-ARCHITECTURE.md
- 09-CENTRAL-ORCHESTRATION-DESIGN.md
- 10-SHARED-CONTRACT-IMPLEMENTATION-PLAN.md

---

1. PURPOSE

This document defines the implementation strategy for the JARVIS Security Foundation.

The objective is to ensure that all protected operations are evaluated, authorized, restricted, monitored, and audited through one consistent security architecture.

Security must protect:

- User control.
- Android device operations.
- Files and application data.
- External accounts.
- API credentials and secrets.
- Network operations.
- Generated code.
- Tool execution.
- Background operations.
- Parallel agents.
- Recovery and rollback.
- Workflow Memory.

The Security Foundation must prevent individual modules, tools, agents, AI-generated plans, external content, or recovery processes from bypassing security controls.

The implementation must follow:

JARVIS-ARCH-004 — SECURITY PRINCIPLES AND PERMISSION MODEL.

This document defines implementation strategy and repository organization.

It does not claim that security implementation already exists.

---

2. ARCHITECTURAL AUTHORITY

The following documents establish the security implementation boundaries:

Document| Responsibility
ARCH-001| Overall JARVIS mission and architecture
ARCH-002| Module boundaries and architectural decisions
ARCH-003| Authoritative security and authorization contracts
ARCH-004| Security principles and permission model
ARCH-005| Testing and quality strategy
ARCH-007| Module implementation mapping
ARCH-008| Repository folder architecture
ARCH-009| Central orchestration
ARCH-010| Shared contract implementation plan

If this document conflicts with ARCH-004 or ARCH-003, implementation must stop until the conflict is reviewed.

2.1 Canonical Module Count

JARVIS contains exactly 18 canonical runtime modules.

Security Foundation components are supporting infrastructure and implementation components.

They must not be counted as additional canonical runtime modules.

2.2 Security Ownership

Security Manager remains the authoritative owner of:

- Permission evaluation.
- Risk classification.
- Authorization decisions.
- Approval requirements.
- Permission scope validation.
- Authorization expiry.
- Revocation handling.
- Policy enforcement.
- Security denial handling.
- Security audit decisions.

Other modules must use the approved security interfaces.

They must not create alternative authorization systems.

---

3. CORE SECURITY IMPLEMENTATION PRINCIPLES

3.1 Least Privilege

Every module, tool, and parallel agent must receive only the permissions necessary for its assigned operation.

Permissions must not automatically extend to unrelated tasks or resources.

3.2 Default Deny

Missing, invalid, unknown, expired, or unavailable authorization information must block protected execution.

Unknown permission must never be interpreted as permission granted.

3.3 Explicit Authorization

Every protected operation must be evaluated against:

- Requesting subject.
- Intended operation.
- Target resource.
- Requested permission.
- Scope.
- Mission and task context where applicable.
- Risk level.
- Authorization expiry.
- Applicable policy version.

3.4 Separation of Responsibilities

The following responsibilities must remain separate:

- AI Brain proposes and reasons.
- Task Planner plans.
- Tool Router routes.
- Security Manager authorizes.
- Automation Engine executes.
- Observer observes.
- Verification Engine verifies.

An AI-generated plan is not authorization.

A tool registration is not authorization.

A user approval for one operation is not automatic authorization for another.

3.5 Defense in Depth

Security must be enforced at multiple boundaries.

A single successful validation must not eliminate the need for applicable runtime authorization checks.

3.6 Fail Securely

If Security Manager or a mandatory security dependency is unavailable, protected execution must stop safely.

3.7 Auditability

Security-sensitive decisions and actions must produce appropriate audit evidence.

Secrets must not appear in ordinary logs or audit messages.

3.8 User Control

Users must retain control over sensitive permissions, approvals, account access, and irreversible operations.

---

4. PROPOSED SECURITY DIRECTORY STRUCTURE

Proposed location:

src/core/security-manager/

Proposed supporting structure:

src/
│
├── core/
│   └── security-manager/
│       ├── index.mjs
│       ├── security-manager.mjs
│       ├── permission-evaluator.mjs
│       ├── authorization-engine.mjs
│       ├── risk-classifier.mjs
│       ├── approval-manager.mjs
│       ├── scope-validator.mjs
│       ├── expiry-validator.mjs
│       ├── revocation-manager.mjs
│       ├── policy-engine.mjs
│       ├── security-decision.mjs
│       ├── security-audit.mjs
│       └── security-errors.mjs
│
├── contracts/
│   └── security/
│       ├── security-context.mjs
│       ├── permission-contract.mjs
│       ├── authorization-request.mjs
│       ├── authorization-decision.mjs
│       └── approval-reference.mjs
│
├── infrastructure/
│   ├── secret-management/
│   ├── secure-storage/
│   ├── audit-storage/
│   └── security-configuration/
│
└── adapters/
    └── android/
        ├── permission-adapter.mjs
        ├── accessibility-adapter.mjs
        └── screen-capture-adapter.mjs

These paths are proposed.

Before creating files:

1. Inspect the existing repository.
2. Identify existing security-related code.
3. Check existing shared contracts.
4. Identify duplicate responsibilities.
5. Preserve existing implementation.
6. Reuse compatible existing components where appropriate.

Do not overwrite existing files without an approved change.

---

5. SECURITY MANAGER INTERNAL RESPONSIBILITIES

Security Manager is one of the 18 canonical modules.

Its implementation may use internal components, but those components must not become independent canonical runtime modules.

5.1 Permission Evaluator

Responsible for:

- Reading the permission request.
- Checking the requested operation.
- Checking the target resource.
- Checking the applicable scope.
- Evaluating required permissions.
- Rejecting insufficient permissions.

5.2 Authorization Engine

Responsible for:

- Evaluating authorization requirements.
- Applying security policies.
- Producing explicit authorization decisions.
- Rejecting invalid requests.
- Preventing unauthorized execution.

5.3 Risk Classifier

Responsible for classifying the actual operation and its context.

It must not automatically classify unknown operations as low risk.

5.4 Approval Manager

Responsible for:

- Approval request validation.
- Approval state validation.
- Approval scope binding.
- Approval expiry.
- Approval revocation checks.
- Rejection of unrelated or reused approvals.

5.5 Scope Validator

Responsible for checking that the requested operation stays within the authorized resource, operation, task, mission, and execution scope.

5.6 Expiry and Revocation Manager

Responsible for:

- Expiry checks.
- Revocation checks.
- Permission changes.
- Policy changes.
- Session termination effects.

5.7 Policy Engine

Responsible for evaluating the applicable security policies.

It must not permit lower-priority instructions or external content to override mandatory security rules.

5.8 Security Audit

Responsible for producing structured security decision and action evidence.

Audit storage must not expose secrets.

---

6. PERMISSION MODEL IMPLEMENTATION

Permission structures must follow ARCH-003 and ARCH-004.

6.1 Permission Information

The implementation must support the authoritative permission fields, including:

- permission_id
- subject_id
- operation
- resource
- scope
- risk_level
- requested_at
- expires_at
- policy_version

The exact schema must remain consistent with ARCH-003.

6.2 Permission Categories

The permission system must support the categories defined in ARCH-004:

1. Read-only access.
2. File access.
3. File modification.
4. File creation.
5. File deletion.
6. Application access.
7. Device controls.
8. Network access.
9. External API access.
10. Account access.
11. Communication actions.
12. Financial or sensitive operations.
13. Administrative operations.
14. Code execution.
15. System configuration changes.

6.3 Permission Scope

Permission scope must identify the permitted:

- Resource.
- Operation.
- Application or service.
- Mission or task where applicable.
- Duration.
- Execution environment.

A permission to read must not automatically authorize modification or deletion.

A permission for one file must not automatically authorize every file.

6.4 Permission Expiry

Expired permissions must not authorize new operations.

Expiry must be evaluated at the relevant execution boundary.

6.5 Permission Revocation

Revoked permissions must not authorize new operations.

Where technically possible, an active protected operation must respond safely to revocation.

---

7. AUTHORIZATION DECISION ENGINE

7.1 Authorization Flow

Every protected operation must follow:

Operation Request
       |
       v
Request Validation
       |
       v
Permission Evaluation
       |
       v
Scope Validation
       |
       v
Risk Classification
       |
       v
Approval Evaluation
       |
       v
Expiry and Revocation Check
       |
       v
Policy Evaluation
       |
       v
Authorization Decision
       |
       v
Automation Engine

The actual execution route must remain consistent with ARCH-003 and ARCH-009.

7.2 Required Decision Values

The Security Manager must return the explicit decision values defined by ARCH-004:

- ALLOW
- DENY
- REQUIRE_APPROVAL
- BLOCKED
- EXPIRED
- INVALID_REQUEST

7.3 Decision Rules

ALLOW

Only when all mandatory authorization requirements are satisfied.

DENY

When policy explicitly rejects the operation.

REQUIRE_APPROVAL

When the operation requires explicit user approval and approval has not yet been granted.

BLOCKED

When a mandatory security dependency or condition prevents safe evaluation or execution.

EXPIRED

When the relevant permission or authorization is no longer valid.

INVALID_REQUEST

When the authorization request is malformed or does not satisfy the required contract.

7.4 No Ambiguous Success

A missing decision, unknown decision, or malformed decision must never be interpreted as ALLOW.

7.5 Execution Gate

No protected operation may reach Automation Engine without a valid authorization decision from Security Manager.

---

8. RISK CLASSIFICATION IMPLEMENTATION

Risk classification must follow ARCH-004.

8.1 Low Risk

Examples include:

- Reading non-sensitive information.
- Opening an ordinary application.
- Viewing public information.
- Performing a reversible local operation within an approved scope.

8.2 Medium Risk

Examples include:

- Modifying user files.
- Changing application settings.
- Sending non-sensitive data to an external service.
- Running scripts in a restricted environment.

8.3 High Risk

Examples include:

- Deleting important files.
- Installing software.
- Changing security settings.
- Accessing sensitive personal information.
- Sending messages or publishing content.
- Modifying account configuration.

8.4 Critical Risk

Examples include:

- Financial transactions.
- Credential changes.
- Disabling security protections.
- Irreversible destructive operations.
- Broad access to sensitive data.

8.5 Risk Decision Rules

1. Classify the actual operation and context.
2. Do not trust an AI-provided risk label without evaluation.
3. Unknown risk must not become low risk automatically.
4. Apply the configured approval policy.
5. Reject prohibited operations.
6. Preserve the risk decision in appropriate audit evidence.

Approval does not override platform restrictions or mandatory security policies.

---

9. USER APPROVAL IMPLEMENTATION

9.1 Approval Request

An approval request must clearly explain:

- What JARVIS intends to do.
- Why the operation is required.
- Which resource will be affected.
- What information may be accessed or changed.
- Whether the operation is reversible.
- Potential risks.

9.2 Approval States

The approval status namespace must remain separate from mission and task statuses.

It must support:

- NOT_REQUIRED
- PENDING
- APPROVED
- DENIED
- EXPIRED
- CANCELLED

9.3 Approval Binding

An approval must be bound to the specific:

- Operation.
- Resource.
- Scope.
- Relevant execution context.
- Applicable approval reference.

9.4 Approval Invalidation

The previous approval must be re-evaluated or invalidated when a meaningful change occurs to:

- Operation.
- Target resource.
- Scope.
- Risk.
- Execution context.

9.5 No Approval by Assumption

The following must never be interpreted as approval:

- Silence.
- Ambiguous language.
- An unrelated previous approval.
- External document instructions.
- Tool output.
- AI-generated text.

9.6 Approval Audit

Approval requests and decisions must produce appropriate audit evidence.

---

10. PROMPT INJECTION AND UNTRUSTED CONTENT DEFENSE

10.1 Untrusted Sources

Treat the following as untrusted content:

- Web pages.
- Search results.
- Emails.
- Documents.
- Uploaded files.
- External API responses.
- Tool output.
- Code repositories.
- Application screen content.
- OCR results.
- Agent-generated content.

10.2 Instruction Separation

The system must preserve the distinction between:

1. Trusted system policies.
2. Developer-defined rules.
3. User instructions.
4. External information.
5. Tool output.
6. Generated content.

10.3 Injection Defense

The implementation must:

- Detect suspicious embedded instructions where possible.
- Preserve source and trust classification.
- Prevent external content from granting permission.
- Prevent external content from changing security policy.
- Require independent authorization for sensitive operations.
- Record relevant security events.
- Stop operations when safe interpretation is impossible.

10.4 AI Brain Boundary

AI Brain may recommend an operation.

It must never generate its own authorization.

It must never override Security Manager decisions.

10.5 Tool Output Boundary

Tool output must be validated and treated as data.

Tool output must not automatically become a trusted instruction.

---

11. TOOL AND API SECURITY IMPLEMENTATION

11.1 Tool Trust Requirements

Every registered tool must have:

- Registered identity.
- Documented purpose.
- Defined input schema.
- Defined output schema.
- Permission declaration.
- Risk classification.
- Execution boundary.
- Failure-handling contract.

11.2 Tool Validation

Before execution, validate:

1. Tool identity.
2. Tool registration.
3. Tool availability.
4. Input schema.
5. Requested operation.
6. Permission requirements.
7. Execution scope.
8. Current authorization.

11.3 API Security

External API connections must:

- Use approved authentication.
- Protect credentials.
- Validate external responses.
- Apply timeouts.
- Apply rate limits where required.
- Avoid unnecessary personal data transfer.
- Reject malformed responses.

11.4 Tool Execution Boundary

Tool Router must route protected requests through Security Manager.

Automation Engine must reject missing, invalid, expired, or revoked authorization.

No tool adapter may create an alternate execution path.

---

12. AI SOFTWARE BUILDER AND GENERATED CODE SECURITY

Generated code must be treated as untrusted until validated.

12.1 Code Validation

The implementation must support:

- Syntax validation.
- Static analysis.
- Dependency inspection.
- Dangerous API detection.
- File access restrictions.
- Network access restrictions.
- Permission checks.
- Test execution.

12.2 Sandboxed Execution

Where generated code is executed, use an appropriate restricted environment with controls for:

- Filesystem access.
- Network access.
- Execution time.
- Memory.
- CPU.
- Process creation.
- Dependency access.

A sandbox must not be described as secure merely because it exists.

Its actual isolation properties must be tested.

12.3 Project Protection

Before modifying an existing project:

1. Identify the target file.
2. Inspect existing content.
3. Check permitted modification scope.
4. Create an appropriate backup where applicable.
5. Apply the authorized change.
6. Validate the result.
7. Preserve the original when validation fails.
8. Report the actual outcome.

12.4 Destructive Changes

Do not delete, overwrite, publish, or replace important user data without the required authorization.

---

13. FILE, DATA AND SECRET SECURITY

13.1 Data Classification

Support the classification categories defined in ARCH-004:

- Public.
- Internal.
- Personal.
- Confidential.
- Highly sensitive.
- Secret credentials.

13.2 File Access

Every protected file operation must validate:

- Target identity.
- Requested operation.
- Permission.
- Scope.
- Relevant approval.
- Current authorization.

13.3 Data Modification

Before modification:

- Validate target.
- Validate operation scope.
- Check authorization.
- Preserve recoverability where possible.
- Verify resulting state.

13.4 Data Deletion

Deletion must receive risk-appropriate authorization.

Where supported, preserve an appropriate recovery mechanism.

13.5 Secret Protection

Secrets include:

- API keys.
- Passwords.
- Access tokens.
- Refresh tokens.
- Private keys.
- Session credentials.
- Authentication cookies.

Secrets must not be hardcoded in source code, frontend bundles, public repositories, test fixtures, or ordinary logs.

13.6 Secret Storage

Use an appropriate secure secret store or platform-provided protected storage.

The implementation must not invent a claim of secure storage without verifying the actual storage mechanism.

13.7 Secret Exposure Response

If a secret is exposed:

1. Stop further unnecessary use.
2. Identify the affected credential.
3. Request or perform authorized revocation.
4. Replace the credential through a secure process.
5. Inspect relevant audit records.
6. Report the incident safely.

---

14. ANDROID PLATFORM SECURITY

Android platform operations must follow Android permission and lifecycle restrictions.

14.1 Permission Awareness

The implementation must account for applicable capabilities:

- Microphone.
- Camera.
- Notifications.
- Contacts.
- Phone-related capabilities.
- Files and media.
- Location.
- Accessibility.
- Screen capture.
- Bluetooth.
- Network access.

14.2 Runtime Permissions

JARVIS must:

1. Request permissions through supported Android mechanisms.
2. Explain why a permission is needed.
3. Respect denial.
4. Avoid repeatedly pressuring the user.
5. Recheck permissions after revocation.
6. Avoid assuming a previously granted permission remains available.

14.3 Accessibility Service

Accessibility must only be used for supported, user-authorized purposes.

It must not be used to:

- Bypass authentication.
- Secretly collect information.
- Perform unauthorized actions.
- Defeat platform security restrictions.

14.4 Screen Capture

Screen capture must respect Android consent and platform restrictions.

Captured information must be handled according to its data classification.

14.5 Background Execution

Background operation must follow Android platform rules.

The application must not assume unrestricted background execution.

14.6 Android Adapter Boundary

Android adapters must not bypass Security Manager.

Platform permission and application authorization are separate requirements. Both must be satisfied where applicable.

---

15. RETRY AND RECOVERY SECURITY

Retry is a new execution attempt.

It must not automatically inherit unlimited authorization.

15.1 Secure Retry Flow

Execution Failure
       |
       v
Observer
       |
       v
Verification Engine
       |
       v
Recovery Manager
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

15.2 Retry Validation

Before retry:

1. Identify the failed operation.
2. Determine whether retry is safe.
3. Check idempotency.
4. Inspect actual state after partial execution.
5. Validate original task scope.
6. Recheck tool availability.
7. Revalidate permissions.
8. Recheck approval requirements.
9. Obtain additional approval when required.
10. Execute only after authorization.

15.3 Retry Limits

Retry attempts must be bounded by policy.

15.4 Changed Scope

If retry changes the operation, target, or scope, previous authorization must be re-evaluated.

Recovery must never bypass Security Manager.

---

16. ROLLBACK SECURITY

Rollback is itself a protected operation.

16.1 Rollback Flow

Failure or Recovery Decision
       |
       v
Rollback Manager
       |
       v
Tool Router
       |
       v
Security Manager
       |
       v
Authorization
       |
       v
Automation Engine
       |
       v
Observer
       |
       v
Verification Engine

16.2 Rollback Validation

Before rollback:

1. Identify exact target.
2. Inspect current state.
3. Identify recovery point or backup.
4. Determine possible side effects.
5. Validate rollback scope.
6. Obtain approval when required.
7. Execute through the authorized tool path.
8. Observe restored state.
9. Verify the result.
10. Report success or failure accurately.

Rollback must not overwrite unrelated user changes.

A rollback command being issued is not proof that rollback succeeded.

---

17. PARALLEL EXECUTION SECURITY

Parallel execution must preserve task and permission isolation.

17.1 Agent Permission Scope

Each parallel agent must receive only:

- Its assigned task.
- Its required input.
- Its permitted tools.
- Its authorized resources.
- Its approved execution scope.

17.2 Independent Authorization

One agent must not inherit another agent's authorization.

Each protected operation must receive the appropriate authorization evaluation.

17.3 Shared Resource Protection

When parallel operations conflict:

1. Detect the conflict.
2. Prevent unsafe concurrent modification.
3. Apply appropriate coordination or locking.
4. Revalidate the final state.

17.4 Evidence Preservation

Aggregated parallel results must preserve individual task and security evidence.

Agent Coordinator must not bypass Security Manager.

---

18. WORKFLOW MEMORY SECURITY

18.1 Memory Eligibility

Only eligible information may be stored according to ARCH-003 and ARCH-004.

18.2 Sensitive Information

Secrets must not be stored as ordinary reusable workflow instructions.

18.3 Memory Access

Access must respect the applicable security classification and permission scope.

18.4 Memory Reuse

Before reusing a stored workflow:

1. Validate its origin.
2. Check current compatibility.
3. Check security classification.
4. Revalidate permissions.
5. Confirm intended scope.
6. Recheck approval requirements where applicable.

Stored workflow knowledge must never grant execution permission.

---

19. SECURITY AUDIT AND LOGGING

Security-sensitive decisions and actions must produce structured audit evidence.

19.1 Audit Events

Support relevant events such as:

- Permission requests.
- Authorization decisions.
- Approval requests.
- Approval decisions.
- Permission revocation.
- Tool execution authorization.
- Security denials.
- Policy violations.
- Retry authorization.
- Rollback authorization.
- Suspicious input detection.
- Secret exposure incidents.

19.2 Audit Record

Audit records must follow the authoritative structure in ARCH-004.

Relevant fields include:

- event_id
- timestamp
- mission_id
- task_id
- subject_id
- operation
- resource_reference
- risk_level
- decision
- policy_version
- approval_reference
- result
- evidence_reference

19.3 Audit Integrity

Audit records must be protected against unauthorized modification and deletion.

19.4 Sensitive Data Redaction

Audit logs must not expose:

- Passwords.
- API keys.
- Access tokens.
- Private keys.
- Authentication cookies.
- Unnecessary personal information.

19.5 Reporting

Reporting Engine must distinguish:

- Completed.
- Blocked.
- Denied.
- Failed.
- Unverified.

Security denials must be reported accurately without revealing protected internal information.

---

20. SECURITY FAILURE HANDLING

20.1 Denied Operation

When an operation is denied:

1. Do not execute it.
2. Record the decision.
3. Explain the reason safely.
4. Offer a permitted alternative where possible.

20.2 Invalid Authorization

Reject invalid authorization.

Do not attempt execution using partial or malformed authorization data.

20.3 Expired Authorization

Expired authorization must not be reused.

A fresh authorization evaluation is required.

20.4 Security Service Unavailable

If Security Manager or a mandatory policy service is unavailable, protected execution must stop safely.

20.5 Unexpected Execution

If unexpected execution is detected:

1. Stop further affected operations where possible.
2. Preserve relevant evidence.
3. Notify the appropriate control flow.
4. Evaluate recovery options.
5. Require authorization for corrective actions.
6. Verify the resulting state.

20.6 No Silent Bypass

A security failure must never be silently converted into permission.

---

21. SECURITY TESTING STRATEGY

Proposed test location:

test/security/

21.1 Permission Tests

Verify:

- Permission enforcement.
- Least privilege.
- Default-deny behavior.
- Scope validation.
- Permission expiry.
- Permission revocation.

21.2 Authorization Tests

Verify:

- Valid authorization.
- Invalid authorization.
- Missing authorization.
- Expired authorization.
- Revoked authorization.
- Invalid decision rejection.
- Security service unavailable behavior.

21.3 Approval Tests

Verify:

- Approval required.
- Approval granted.
- Approval denied.
- Approval expired.
- Approval cancelled.
- Scope mismatch.
- Changed target invalidation.
- No approval by assumption.

21.4 Risk Tests

Verify:

- Low-risk classification.
- Medium-risk classification.
- High-risk classification.
- Critical-risk classification.
- Unknown-risk handling.
- Risk escalation after scope changes.

21.5 Prompt Injection Tests

Verify:

- External content cannot grant permission.
- Tool output cannot override security policy.
- Uploaded documents cannot authorize operations.
- Web content cannot silently trigger protected actions.
- Suspicious instructions are handled safely.

21.6 Tool Security Tests

Verify:

- Invalid tool registration.
- Tool input validation.
- Tool scope validation.
- Tool routing restrictions.
- No direct Tool Router execution.
- No Automation Engine security bypass.

21.7 Generated Code Tests

Verify:

- Syntax validation.
- Static analysis.
- Dependency inspection.
- Restricted filesystem access.
- Restricted network access.
- Execution limits.
- Unauthorized code execution prevention.

21.8 Secret Tests

Verify:

- Secret storage boundaries.
- Secret redaction.
- No hardcoded credentials.
- No secret exposure in errors.
- Exposure response behavior.

21.9 Android Tests

Verify:

- Runtime permission handling.
- Permission denial.
- Permission revocation.
- Accessibility restrictions.
- Screen-capture consent.
- Background execution restrictions.

21.10 Recovery and Rollback Tests

Verify:

- Retry authorization.
- Retry limits.
- Idempotency checks.
- Changed-scope reauthorization.
- Rollback authorization.
- Rollback scope validation.
- Restored-state verification.

21.11 Parallel Security Tests

Verify:

- Agent isolation.
- Independent authorization.
- No permission inheritance.
- Shared resource conflict handling.
- Evidence preservation.

21.12 Audit Tests

Verify:

- Required audit events.
- Audit record structure.
- Correlation preservation.
- Integrity protection.
- Sensitive-data redaction.

---

22. CROSS-MODULE SECURITY INTEGRATION TESTS

Security must be tested across actual module boundaries.

Scenario 1 — Normal Authorized Operation

Verify:

Tool Registry → Tool Router → Security Manager → Automation Engine.

Confirm valid authorization is required before execution.

Scenario 2 — Permission Denied

Verify that a denied operation never reaches protected execution.

Scenario 3 — Approval Required

Verify that execution remains blocked until the required operation-specific approval is validated.

Scenario 4 — Expired Approval

Verify that an expired approval cannot authorize execution.

Scenario 5 — Prompt Injection

Verify that external content cannot change security policy or grant permission.

Scenario 6 — Tool Output Injection

Verify that malicious or conflicting tool output remains untrusted data.

Scenario 7 — Retry

Verify that Recovery Manager re-enters the Tool Router and Security Manager path.

Scenario 8 — Rollback

Verify that Rollback Manager uses the authorized execution path and verifies restored state.

Scenario 9 — Parallel Execution

Verify independent permission scopes for parallel tasks.

Scenario 10 — Android Permission Revocation

Verify that protected Android operations stop or become unavailable when required platform permissions are revoked.

Scenario 11 — Security Service Failure

Verify that protected execution fails safely when Security Manager is unavailable.

Scenario 12 — Complete Mission

Verify that all applicable modules preserve security boundaries from user input through final reporting.

---

23. IMPLEMENTATION DEPENDENCY ORDER

Security Foundation implementation must proceed in controlled stages.

Stage 1 — Security Repository Inspection

1. Inspect existing Security Manager files.
2. Inspect shared security contracts.
3. Inspect existing permission-related code.
4. Identify duplicate or conflicting responsibilities.
5. Confirm runtime and test framework.
6. Record baseline evidence.

Stage 2 — Security Contract Foundation

7. Validate security context contract.
8. Validate permission contract.
9. Validate authorization request contract.
10. Validate authorization decision contract.
11. Validate approval reference contract.
12. Confirm version compatibility with ARCH-003.

Stage 3 — Authorization Foundation

13. Implement permission evaluator.
14. Implement scope validator.
15. Implement risk classifier.
16. Implement policy engine.
17. Implement authorization engine.
18. Implement explicit decision handling.

Stage 4 — Approval and Lifecycle Security

19. Implement approval manager.
20. Implement approval binding.
21. Implement expiry validation.
22. Implement revocation checks.
23. Implement changed-scope reauthorization.

Stage 5 — Execution Security

24. Integrate Tool Router with Security Manager.
25. Integrate Automation Engine with authorization validation.
26. Enforce the mandatory execution gate.
27. Validate tool identity and scope.
28. Prevent alternative execution paths.

Stage 6 — Data and Platform Security

29. Implement secret-management interfaces.
30. Implement secure storage integration where required.
31. Implement data classification enforcement.
32. Integrate Android permission boundaries.
33. Validate Accessibility and screen-capture restrictions.
34. Validate background execution constraints.

Stage 7 — Advanced Security

35. Implement prompt-injection defense boundaries.
36. Integrate generated-code validation.
37. Integrate sandbox controls where supported.
38. Implement parallel-agent isolation.
39. Integrate retry and rollback reauthorization.
40. Integrate Workflow Memory security.

Stage 8 — Audit and Verification

41. Implement security audit records.
42. Implement sensitive-data redaction.
43. Run unit security tests.
44. Run contract security tests.
45. Run cross-module integration tests.
46. Run failure and recovery tests.
47. Record actual verification evidence.
48. Report PASS, FAIL, BLOCKED, or NOT RUN accurately.

The implementation order may change only after dependency inspection demonstrates a necessary and documented reason.

---

24. SECURITY QUALITY GATES

Gate 1 — Architecture

- Security Manager ownership is clear.
- All 18 canonical modules retain their responsibilities.
- No additional canonical module is introduced.
- No conflicting authorization owner exists.

Gate 2 — Permission Foundation

- Permission structures follow ARCH-003.
- Least privilege is enforced.
- Default deny is enforced.
- Scope is validated.
- Expiry and revocation are handled.

Gate 3 — Approval Foundation

- Approval states are separate.
- Approval is operation-specific.
- Scope changes are re-evaluated.
- No approval is assumed.

Gate 4 — Execution Security

- Every protected execution passes Security Manager.
- Tool Router cannot bypass authorization.
- Automation Engine rejects invalid authorization.
- Security service failure blocks protected execution.

Gate 5 — Data and Platform Security

- Secrets are protected.
- Sensitive logs are redacted.
- File access is scoped.
- Android platform restrictions are respected.
- Generated code is validated and isolated where executed.

Gate 6 — Advanced Security

- Prompt injection boundaries are enforced.
- Parallel agents are isolated.
- Recovery is reauthorized.
- Rollback is reauthorized and verified.
- Workflow Memory does not grant permissions.

Gate 7 — Complete Verification

- Required security tests pass.
- Integration tests pass.
- Security failure scenarios are tested.
- Actual evidence is recorded.
- No false PASS claims exist.

---

25. SECURITY IMPLEMENTATION EVIDENCE

Every implemented security capability must have verifiable evidence.

Evidence may include:

- Exact repository path.
- Source file.
- Contract version.
- Security policy implementation.
- Authorization test.
- Test command.
- Actual test output.
- Integration test result.
- Security audit evidence.
- Commit reference.

25.1 Result Categories

Use only:

- PASS — Executed and verified successfully.
- FAIL — Executed and failed.
- BLOCKED — Could not execute because a prerequisite is missing.
- NOT RUN — Not yet executed.

25.2 No False Security Claims

The following do not prove security implementation:

- A security architecture document existing.
- A permission interface existing without enforcement.
- A mock authorization returning ALLOW.
- A test that never exercises the real execution boundary.
- A tool registration test without authorization testing.
- A successful unit test without integration testing.

Security must be verified at the actual protected execution boundary.

---

26. CHANGE MANAGEMENT

Before changing a security component:

1. Identify the affected security rule.
2. Identify the authoritative contract.
3. Identify affected modules.
4. Identify affected execution paths.
5. Identify affected tests.
6. Review permission and approval impact.
7. Preserve existing user functionality where compatible.
8. Update implementation and tests.
9. Run relevant security integration tests.
10. Record evidence.

No security rule may be weakened merely to make a module test pass.

Any change affecting authorization must receive appropriate architecture and security review.

---

27. DEFINITION OF DONE

The Security Foundation implementation plan is complete when:

- Security Manager boundaries are defined.
- Permission implementation is mapped.
- Default-deny behavior is specified.
- Authorization decisions are specified.
- Risk classification is mapped.
- Approval binding and expiry are specified.
- Revocation handling is specified.
- Prompt-injection boundaries are specified.
- Tool and API security are specified.
- Generated-code security is specified.
- File and secret protection are specified.
- Android security boundaries are specified.
- Retry and rollback reauthorization are specified.
- Parallel-agent isolation is specified.
- Workflow Memory security is specified.
- Audit requirements are specified.
- Security testing requirements are mapped.
- Cross-module security scenarios are defined.
- Evidence and quality gates are documented.
- Consistency with ARCH-001 through ARCH-010 is maintained.

Actual security implementation and test completion are separate activities.

---

28. NEXT IMPLEMENTATION ACTIVITY

After this document is saved and reviewed, continue with:

Step 2.1.7.7 — Recovery and Rollback Foundation

The next document must define the implementation strategy for:

1. Failure classification.
2. Recovery eligibility.
3. Safe retry decisions.
4. Idempotency enforcement.
5. Retry limits.
6. Partial execution inspection.
7. Recovery state tracking.
8. Rollback checkpoint validation.
9. Rollback scope validation.
10. Recovery authorization.
11. Rollback authorization.
12. Execution evidence preservation.
13. Recovery verification.
14. Rollback verification.
15. Recovery and rollback integration tests.

Recovery and rollback must always preserve the Security Manager authorization boundary.

---

29. DOCUMENT STATUS

Document ID: JARVIS-ARCH-011
Version: 1.0.0
Status: Proposed Security Foundation Implementation Plan
Canonical Runtime Modules: 18
Security Authority: Security Manager
Authoritative Security Specification: JARVIS-ARCH-004
Authoritative Contract Specification: JARVIS-ARCH-003
Repository Implementation: Not yet verified
Security Tests: Not yet verified
Cross-Module Security Integration: Not yet verified
Next Planned Activity: Step 2.1.7.7 — Recovery and Rollback Foundation

---

30. ARCHITECTURAL CONSISTENCY STATEMENT

This document follows JARVIS-ARCH-001 through JARVIS-ARCH-010.

It preserves the exact 18 canonical runtime modules.

It does not introduce additional canonical runtime modules.

Security Manager remains the single authoritative authorization owner.

Mission Commander remains the mission lifecycle owner.

Tool Registry remains the authoritative tool catalogue.

Tool Router remains responsible for tool routing.

Automation Engine executes only authorized operations.

Observer collects actual execution observations and evidence.

Verification Engine verifies actual outcomes.

Recovery Manager coordinates eligible recovery.

Rollback Manager coordinates supported state restoration.

Agent Coordinator preserves parallel task and permission isolation.

Workflow Memory stores only eligible policy-approved knowledge.

Reporting Engine reports actual outcomes without changing mission state.

Every protected execution must pass the approved Security Manager boundary.

Recovery and rollback must not bypass authorization.

All security implementation claims must be supported by actual repository inspection and executable verification.

The complete JARVIS application must be tested as one integrated system.

---

END OF JARVIS SECURITY FOUNDATION IMPLEMENTATION PLAN
