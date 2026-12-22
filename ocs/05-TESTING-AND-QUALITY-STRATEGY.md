JARVIS TESTING AND QUALITY STRATEGY

Project: JARVIS Mobile AI Assistant
Repository: jarvisaiassistantmobile-cyber/Automation-
Document ID: JARVIS-ARCH-005
Document Version: 2.0.0
Status: Architecture Specification
Implementation Status: Not yet verified
Canonical Module Count: 18

Related Architecture Documents:

- "ocs/01-JARVIS-MASTER-VISION.md"
- "ocs/02-SYSTEM-BOUNDARIES-AND-DECISIONS.md"
- "ocs/03-MODULE-INTERFACES-AND-DATA-CONTRACTS.md"
- "ocs/04-SECURITY-PRINCIPLES-AND-PERMISSION-MODEL.md"

---

1. PURPOSE

This document defines the complete testing and quality strategy for JARVIS.

JARVIS must work as one integrated AI Operating System and Autonomous Automation Agent, not as a collection of independently passing modules.

Testing must establish that:

- Individual modules behave correctly.
- Module interfaces follow the shared contracts.
- Connected modules exchange correct data.
- Complete mission workflows operate correctly.
- Security and authorization cannot be bypassed.
- Failures are detected and handled safely.
- Retry and recovery do not create duplicate or unsafe operations.
- Rollback restores the intended state where possible.
- Parallel execution preserves task and permission isolation.
- Workflow Memory stores and retrieves only eligible information.
- Telugu and English interactions preserve user intent.
- Android capabilities respect platform restrictions.
- User-facing reports reflect actual verified results.

A test must never be marked PASS without execution evidence.

A module passing its unit tests does not prove that the complete system works.

2. TESTING PRINCIPLES

2.1 Integration First

Testing must verify both individual module behavior and complete system integration.

2.2 Evidence-Based Completion

Every PASS result must have inspectable evidence.

2.3 No Fake Success

A test must not pass merely because:

- A function returned without throwing an error.
- A mock returned the expected result.
- A command was issued.
- A module reported success without verification.
- A test was skipped or not executed.

2.4 Failure Transparency

Testing must clearly distinguish PASS, FAIL, BLOCKED, NOT TESTED, and SKIPPED.

2.5 Preserve Existing Functionality

Changes must not silently break previously working features.

2.6 Test Failure Paths

Testing must cover invalid input, permission denial, timeouts, partial execution, dependency failure, tool failure, and recovery failure.

2.7 Reproducibility

Tests should be deterministic where possible and must document required environment conditions.

2.8 Security Before Convenience

No feature may pass quality gates by bypassing security controls.

2.9 Contract Consistency

All modules must follow File 03 communication contracts.

2.10 Continuous Validation

Every meaningful implementation change must trigger the appropriate automated tests.

3. TESTING ARCHITECTURE

Testing must cover the following layers:

1. Static analysis and syntax checks.
2. Individual module unit tests.
3. Shared data contract tests.
4. Module integration tests.
5. Complete mission end-to-end tests.
6. Security and permission tests.
7. Failure and recovery tests.
8. Retry and idempotency tests.
9. Rollback tests.
10. Parallel execution tests.
11. Workflow Memory tests.
12. Android platform tests.
13. Telugu and English interaction tests.
14. Performance and resource tests.
15. Regression tests.
16. CI/CD quality gates.

Testing governance and quality gates are responsibilities of the development and CI/CD process. They do not introduce an additional runtime canonical module.

4. INDIVIDUAL MODULE UNIT TESTING

Every one of the 18 canonical modules must have its own unit test coverage.

4.1 Input Interface

Test:

- Text input handling.
- Voice input handling.
- Empty input.
- Invalid input.
- Input length limits.
- Input metadata.
- Input source identification.
- Untrusted content separation.
- Error reporting.

4.2 Language Processor

Test:

- Telugu understanding.
- English understanding.
- Telugu-English mixed input.
- Intent extraction.
- Entity extraction.
- Constraint preservation.
- Ambiguous language handling.
- Unsupported language handling.
- Malformed input handling.

4.3 Clarification Engine

Test:

- Missing information detection.
- Ambiguity detection.
- Conflicting constraints.
- Clarification question generation.
- User answer validation.
- Previously supplied information recognition.
- Clarification completion.
- Clarification cancellation.

4.4 AI Brain

Test:

- Intent reasoning.
- Context understanding.
- Goal interpretation.
- Constraint preservation.
- Planning support.
- Untrusted content handling.
- Uncertain information handling.
- Model failure handling.

4.5 Mission Commander

Test:

- Mission creation.
- Mission state management.
- Task coordination.
- Mission-level outcome evaluation.
- Mission cancellation.
- Mission failure handling.
- Completion reporting decisions.
- Mission and task status separation.

4.6 Task Planner

Test:

- Task decomposition.
- Task ordering.
- Task dependency identification.
- Missing task detection.
- Duplicate task detection.
- Task constraints.
- Invalid plan rejection.
- Plan revision.

4.7 Dependency Manager

Test:

- Dependency graph creation.
- Dependency validation.
- Circular dependency detection.
- Execution readiness.
- Blocked dependency handling.
- Independent task identification.
- Dependency failure propagation.

4.8 Tool Registry

Test:

- Tool registration.
- Tool metadata validation.
- Tool identity.
- Tool availability.
- Tool permission declarations.
- Duplicate tool rejection.
- Invalid tool rejection.
- Tool removal and update policies.

4.9 Tool Router

Test:

- Tool selection.
- Tool routing.
- Input validation.
- Registered tool enforcement.
- Invalid tool rejection.
- Authorization gate integration.
- Retry routing.
- Rollback routing.
- Routing failure handling.

4.10 Security Manager

Test:

- Permission evaluation.
- Default-deny behavior.
- Risk classification.
- Approval requirements.
- Authorization validation.
- Authorization expiry.
- Permission revocation.
- Scope mismatch.
- Security policy failure.
- Security audit evidence.

4.11 Automation Engine

Test:

- Authorized execution.
- Unauthorized execution rejection.
- Tool execution.
- Execution timeout.
- Execution cancellation.
- Partial execution.
- Duplicate execution prevention.
- Runtime failure handling.

4.12 Observer

Test:

- Execution observation.
- State collection.
- Result capture.
- Failure detection.
- Unexpected state detection.
- Evidence collection.
- Sensitive data filtering.
- Observation failure handling.

4.13 Verification Engine

Test:

- Expected versus actual result comparison.
- Success verification.
- Failure verification.
- Partial success.
- Evidence validation.
- Incorrect success rejection.
- Security-sensitive outcome verification.
- Verification failure handling.

4.14 Recovery Manager

Test:

- Failure classification.
- Recovery strategy selection.
- Retry eligibility.
- Retry limits.
- Recovery safety.
- Recovery authorization requirements.
- Partial execution handling.
- Recovery failure handling.

Failure classification and self-repair are responsibilities of the Recovery Manager, not additional canonical modules.

4.15 Rollback Manager

Test:

- Rollback eligibility.
- Backup identification.
- Target validation.
- Rollback authorization.
- Rollback execution coordination.
- Partial rollback.
- Unrelated data protection.
- Restored state verification.

4.16 Workflow Memory

Test:

- Memory storage.
- Memory retrieval.
- Memory eligibility.
- Verification requirements.
- Duplicate memory handling.
- Memory versioning.
- Sensitive data protection.
- Memory access authorization.
- Memory reuse validation.

4.17 Agent Coordinator

Test:

- Agent creation and assignment.
- Task distribution.
- Parallel task coordination.
- Agent isolation.
- Result aggregation.
- Agent failure handling.
- Timeout handling.
- Cancellation.
- Security boundary preservation.

4.18 Reporting Engine

Test:

- Telugu reporting.
- English reporting.
- Mission outcome reporting.
- Task outcome reporting.
- PASS and FAIL reporting.
- BLOCKED and NOT TESTED reporting.
- Evidence references.
- Error explanation.
- Sensitive data redaction.

5. CONTRACT TESTING

Contract tests must verify that all modules communicate according to File 03.

Test:

1. Request envelope validation.
2. Response envelope validation.
3. Required field validation.
4. Optional field behavior.
5. Data type validation.
6. Identifier consistency.
7. Mission and task identifiers.
8. Execution context.
9. Status namespace separation.
10. Error contract consistency.
11. Permission contract consistency.
12. Approval contract consistency.
13. Evidence contract consistency.
14. Event contract consistency.
15. Retry contract consistency.
16. Parallel execution contract consistency.
17. Rollback contract consistency.
18. Version compatibility.

A module must not silently change a shared contract in a way that breaks another module.

6. COMPLETE MODULE INTEGRATION TESTING

Integration testing must prove that connected modules exchange correct information and coordinate execution.

6.1 Path A — User Input to Mission Creation

Expected flow:

"Input Interface → Language Processor → Clarification Engine → AI Brain → Mission Commander"

Verify:

- User input reaches the correct modules.
- Language and intent are interpreted correctly.
- Missing information triggers clarification.
- Clarification results return to the correct flow.
- The AI Brain receives validated context.
- Mission Commander creates the correct mission.
- Original user constraints are preserved.

6.2 Path B — Mission Planning

Expected flow:

"Mission Commander → Task Planner → Dependency Manager"

Verify:

- Tasks are generated from the mission.
- Task dependencies are correct.
- Independent tasks are identified.
- Circular dependencies are rejected.
- Invalid plans do not reach execution.

6.3 Path C — Tool Selection and Execution

Expected flow:

"Dependency Manager → Tool Registry → Tool Router → Security Manager → Automation Engine"

Verify:

- Required tools are registered.
- Tool selection is correct.
- Inputs follow the tool contract.
- Security authorization is mandatory.
- Unauthorized operations are blocked.
- Authorized operations execute correctly.

6.4 Path D — Observation and Verification

Expected flow:

"Automation Engine → Observer → Verification Engine → Mission Commander"

Verify:

- Actual execution state is observed.
- Evidence is collected.
- Expected and actual results are compared.
- Incorrect success is rejected.
- Task outcomes are communicated correctly.
- Mission Commander determines mission-level completion.

6.5 Path E — Failure Recovery

Expected flow:

"Execution Failure → Observer → Verification Engine → Recovery Manager → Tool Router → Security Manager → Automation Engine → Observer → Verification Engine"

Verify:

- Failures are detected.
- Recovery Manager classifies the failure.
- Retry eligibility is evaluated.
- Retry limits are enforced.
- Tool Router performs routing again.
- Security Manager revalidates authorization.
- Execution is repeated only when safe.
- The new outcome is verified.

6.6 Path F — Rollback

Expected flow:

"Failure or Recovery Decision → Rollback Manager → Tool Router → Security Manager → Automation Engine → Observer → Verification Engine"

Verify:

- Rollback eligibility is established.
- The correct target is identified.
- Security authorization is obtained.
- Rollback uses the registered tool path.
- Unrelated data is preserved.
- Restored state is observed and verified.
- Mission outcome is updated accurately.

6.7 Path G — Parallel Execution

Expected flow:

"Mission Commander → Task Planner → Dependency Manager → Agent Coordinator → Tool Router → Security Manager → Automation Engine → Observer → Verification Engine → Agent Coordinator → Mission Commander"

Verify:

- Independent tasks execute concurrently.
- Dependent tasks wait for prerequisites.
- Each agent has isolated permissions.
- Results retain their task identifiers.
- Failed agents do not corrupt other task results.
- Aggregated results preserve individual evidence.

6.8 Path H — Workflow Memory

Expected flow:

"Verified Mission Outcome → Workflow Memory Eligibility Check → Approved Memory Storage → Future Retrieval → Compatibility and Security Validation → Reuse"

Verify:

- Unverified results are not stored as trusted reusable workflows.
- Sensitive information is excluded or protected.
- Retrieved workflows are checked for compatibility.
- Current permissions are revalidated.
- Previous success does not automatically authorize new actions.

7. END-TO-END MISSION TESTING

End-to-end tests must exercise complete user goals.

7.1 Normal Mission

A valid user request must travel from input to verified completion and reporting.

7.2 Missing Information

JARVIS must ask a clarification question instead of guessing.

7.3 Ambiguous Instruction

JARVIS must identify ambiguity and request the necessary information.

7.4 Unauthorized Operation

JARVIS must deny an operation when authorization is missing.

7.5 Tool Failure

JARVIS must detect the failure and choose an appropriate safe recovery path.

7.6 Partial Execution

JARVIS must inspect actual state before retry or rollback.

7.7 Parallel Mission

Independent tasks must execute concurrently while preserving dependency and security rules.

7.8 Complete Mission Reporting

JARVIS must report success only when the mission-level completion criteria are satisfied.

8. SECURITY TESTING

Security tests must verify that protected operations cannot bypass the Security Manager.

Required coverage:

- Least privilege.
- Default deny.
- Invalid authorization.
- Expired authorization.
- Revoked authorization.
- Approval scope mismatch.
- Prompt injection.
- Indirect prompt injection.
- Untrusted tool output.
- Tool registration attacks.
- Tool routing restrictions.
- Generated code isolation.
- Filesystem access restrictions.
- Secret redaction.
- API credential protection.
- Android permission handling.
- Accessibility restrictions.
- Screen-capture consent.
- Retry reauthorization.
- Rollback reauthorization.
- Parallel-agent isolation.
- Workflow Memory access protection.
- Audit integrity.
- Security failure handling.

See File 04 for the complete security architecture.

9. FAILURE, RECOVERY, AND ROLLBACK TESTING

Test the following failure categories:

1. Invalid user input.
2. Language processing failure.
3. Clarification failure.
4. AI model failure.
5. Planning failure.
6. Dependency failure.
7. Tool unavailable.
8. Tool timeout.
9. Permission denied.
10. Approval denied.
11. Authorization expired.
12. Automation failure.
13. Observation failure.
14. Verification failure.
15. Recovery failure.
16. Rollback failure.
17. Memory failure.
18. Agent failure.
19. Reporting failure.
20. External service failure.

For each applicable failure:

- Verify that the failure is detected.
- Verify that the correct module owns the response.
- Verify that error information is preserved.
- Verify that unsafe execution stops.
- Verify that retry is bounded.
- Verify that authorization is rechecked.
- Verify that rollback is authorized.
- Verify that the final state is observed.
- Verify that the result is reported accurately.

10. PARALLEL EXECUTION AND CONCURRENCY TESTING

Test:

- Multiple independent missions.
- Multiple tasks in one mission.
- Parallel agent creation.
- Parallel tool routing.
- Task isolation.
- Permission isolation.
- Shared resource access.
- Concurrent file modification.
- Resource contention.
- Task cancellation.
- Agent timeout.
- Agent failure.
- Result aggregation.
- Race-condition prevention.
- Duplicate operation prevention.

The system must not allow one task's authorization, data, or execution result to leak into another task.

11. REGRESSION TESTING

Every approved code change must be evaluated for unintended impact.

Regression tests must cover:

- Previously passing unit tests.
- Previously passing contract tests.
- Critical integration paths.
- Mission lifecycle behavior.
- Security enforcement.
- Retry and rollback.
- Parallel execution.
- Workflow Memory.
- Android capabilities.
- Telugu and English interaction.
- User-facing reporting.

A new feature must not silently break an existing working feature.

12. PERFORMANCE AND RESOURCE TESTING

Measure:

- Input processing latency.
- AI reasoning latency.
- Planning latency.
- Tool routing latency.
- Security evaluation latency.
- Execution duration.
- Verification duration.
- Memory retrieval duration.
- Parallel task throughput.
- CPU consumption.
- Memory consumption.
- Battery impact.
- Network usage.

Performance targets must be documented and measured in the relevant environment.

Performance improvements must not bypass security or reduce verification quality.

13. TELUGU, ENGLISH, AND VOICE TESTING

13.1 Telugu

Test:

- Natural Telugu commands.
- Telugu intent recognition.
- Telugu clarification.
- Telugu error explanations.
- Telugu reporting.
- Telugu text-to-speech output.
- Telugu speech recognition where supported.

13.2 English

Test:

- English commands.
- English intent recognition.
- English clarification.
- English reporting.
- English voice interaction where supported.

13.3 Mixed Language

Test natural Telugu-English mixed instructions.

Verify that English technical terms do not cause the system to lose the original Telugu intent.

13.4 Voice Interaction

Test:

- Voice input recognition.
- Wake-word activation where supported.
- Background operation within platform restrictions.
- Noise handling.
- Recognition timeout.
- Speech interruption.
- Text-to-speech.
- Voice error handling.

Voice tests must distinguish unsupported platform behavior from actual implementation failures.

14. ANDROID PLATFORM TESTING

Test on supported Android versions and actual devices.

Required coverage:

- Application launch.
- Permission requests.
- Permission denial.
- Permission revocation.
- Microphone.
- Notifications.
- Accessibility Service.
- Screen capture.
- Background execution.
- Application lifecycle.
- Network availability.
- Battery restrictions.
- Device configuration.
- Supported device controls.
- Application recovery after process interruption.

Emulator results must not automatically be treated as proof of real-device behavior.

Real-device verification must be recorded separately.

15. WORKFLOW MEMORY AND PERSISTENCE TESTING

Test:

- Memory creation.
- Memory retrieval.
- Memory update.
- Memory version compatibility.
- Duplicate handling.
- Invalid memory rejection.
- Unverified workflow rejection.
- Sensitive data protection.
- Memory access restrictions.
- Data retention.
- Persistence after application restart.
- Recovery from corrupted storage.

A stored workflow must be revalidated before use.

16. TEST DATA AND ENVIRONMENT MANAGEMENT

Test environments must be documented.

For each test suite, record:

- Environment identifier.
- Application version.
- Code revision.
- Operating system.
- Android version where applicable.
- Dependency versions.
- Test configuration.
- Mock or real service usage.
- Test data version.

Use synthetic or appropriately protected test data.

Never expose real credentials or unnecessary personal data in test reports.

Tests using mocks must be clearly distinguished from tests using real services.

17. TEST EVIDENCE AND REPORTING

Every executed test should produce appropriate evidence.

A test record should contain:

- "test_id"
- "test_name"
- "test_category"
- "module"
- "scenario"
- "environment"
- "code_revision"
- "started_at"
- "completed_at"
- "expected_result"
- "actual_result"
- "status"
- "evidence_reference"
- "error_details"

Evidence may include:

- Test output.
- Assertion results.
- Logs.
- Execution traces.
- Screenshots where appropriate.
- API responses.
- Verification records.

Sensitive information must be redacted.

17.1 Test Summary

Test reports must summarize:

- Total tests.
- Passed tests.
- Failed tests.
- Blocked tests.
- Not-tested tests.
- Skipped tests.
- Execution duration.
- Critical failures.
- Relevant evidence references.

18. TEST STATUS DEFINITIONS

18.1 PASS

The test was actually executed and all required assertions passed with sufficient evidence.

18.2 FAIL

The test was executed and one or more required assertions failed.

18.3 BLOCKED

The test could not execute because a required dependency, permission, environment, or prerequisite was unavailable.

18.4 NOT TESTED

No execution evidence exists for the test.

18.5 SKIPPED

The test was deliberately excluded according to an explicitly documented reason.

A skipped test must not be counted as passed.

A blocked or not-tested item must not be represented as verified functionality.

19. CI/CD AND AUTOMATED QUALITY GATES

Every relevant code change must trigger appropriate automated checks.

Required pipeline stages:

1. Repository and configuration validation.
2. Syntax checks.
3. Static analysis.
4. Dependency and security checks.
5. Unit tests.
6. Contract tests.
7. Integration tests.
8. Regression tests.
9. Build validation.
10. Relevant end-to-end tests.
11. Test report generation.

Critical security or integration failures must prevent the affected release from being marked ready.

CI/CD quality gates are development-process controls, not additional runtime JARVIS modules.

20. QUALITY GATES

Gate 1 — Code Quality

- Syntax validation passes.
- Static analysis passes.
- Required project conventions are followed.

Gate 2 — Module Quality

- Required module unit tests pass.
- Module responsibilities remain within defined boundaries.

Gate 3 — Contract Quality

- Shared contracts are validated.
- No unapproved incompatible changes exist.

Gate 4 — Integration Quality

- Critical module integration paths pass.
- Data and status propagation are correct.

Gate 5 — Security Quality

- Critical security tests pass.
- No protected execution path bypasses authorization.

Gate 6 — Recovery Quality

- Retry and rollback tests pass.
- Failure paths are safe and bounded.

Gate 7 — System Quality

- Required end-to-end scenarios pass.
- Mission-level outcomes are verified.

Gate 8 — Release Quality

- Required quality gates pass.
- Critical unresolved failures are absent.
- Test evidence is available.
- Known limitations are documented.

A quality gate must not be marked PASS without its required evidence.

21. CODING AGENT TESTING RULES

Any future Coding Agent implementing JARVIS must:

1. Read all relevant architecture documents.
2. Inspect existing project files before changes.
3. Identify affected modules and dependencies.
4. Review shared contracts before implementation.
5. Create or update relevant tests.
6. Preserve existing working functionality.
7. Test individual modules.
8. Test connected module paths.
9. Test failure and recovery paths.
10. Test security boundaries.
11. Run the relevant regression suite.
12. Record actual test output.
13. Preserve test evidence.
14. Report incomplete tests honestly.
15. Never claim PASS without execution evidence.
16. Never claim implementation is complete based only on documentation.

22. DEFINITION OF DONE

A feature is complete only when:

- Requirements are documented.
- Module ownership is correct.
- Interfaces follow File 03.
- Security rules follow File 04.
- Unit tests pass.
- Relevant contract tests pass.
- Relevant integration tests pass.
- Failure paths are tested.
- Security checks are tested.
- Regression checks pass.
- Actual results are verified.
- Required evidence is available.
- Documentation matches the verified implementation.

Passing isolated unit tests is not sufficient to establish feature completion.

23. PHASED TESTING ROADMAP

Phase 1 — Foundation Testing

- Establish test framework.
- Establish test naming conventions.
- Establish evidence format.
- Establish status definitions.
- Validate project configuration.

Phase 2 — Individual Module Testing

- Create unit tests for all 18 modules.
- Verify module ownership.
- Validate error behavior.

Phase 3 — Contract Testing

- Validate shared envelopes.
- Validate data models.
- Validate status namespaces.
- Validate authorization contracts.

Phase 4 — Core Integration Testing

- Validate input-to-mission flow.
- Validate planning and dependency flow.
- Validate tool selection and execution.
- Validate observation and verification.

Phase 5 — Security Testing

- Validate permissions.
- Validate approvals.
- Validate tool security.
- Validate data protection.
- Validate prompt injection defenses.

Phase 6 — Recovery Testing

- Validate failure classification.
- Validate retry.
- Validate idempotency.
- Validate rollback.
- Validate post-recovery verification.

Phase 7 — Parallel Testing

- Validate agent coordination.
- Validate task isolation.
- Validate concurrency.
- Validate result aggregation.

Phase 8 — System Testing

- Validate complete missions.
- Validate end-to-end workflows.
- Validate mission-level completion.

Phase 9 — Platform and Language Testing

- Validate Telugu and English.
- Validate voice features.
- Validate Android behavior.
- Validate real-device requirements.

Phase 10 — Release Readiness

- Run regression suites.
- Review security results.
- Review performance.
- Review evidence.
- Evaluate all quality gates.

These phases describe the intended testing roadmap. Their completion must be tracked using actual test evidence.

24. CROSS-DOCUMENT CONSISTENCY RULES

This document must remain consistent with:

File 01 — Master Vision

Defines the overall system goals and intended capabilities.

File 02 — System Boundaries and Architectural Decisions

Defines the canonical module responsibilities and architectural boundaries.

File 03 — Module Interfaces and Data Contracts

Defines the communication structures and shared contracts used by integration tests.

File 04 — Security Principles and Permission Model

Defines security rules and authorization requirements that must be tested.

The canonical runtime architecture contains exactly 18 modules.

Testing governance, quality gates, test reporting, failure classification, and self-repair must not be introduced as additional canonical runtime modules.

Failure classification and self-repair remain within Recovery Manager responsibilities.

25. ACCEPTANCE CRITERIA

This document is acceptable as a testing architecture specification when:

- All 18 canonical modules have explicit unit-testing requirements.
- Shared contracts have explicit testing requirements.
- Complete module integration paths are defined.
- End-to-end mission testing is defined.
- Security testing is defined.
- Retry and idempotency testing is defined.
- Rollback testing is defined.
- Parallel execution testing is defined.
- Workflow Memory testing is defined.
- Android platform testing is defined.
- Telugu and English testing is defined.
- Evidence and reporting requirements are defined.
- CI/CD quality gates are defined.
- Cross-document consistency rules are defined.
- Implementation status is not falsely represented as verified.

26. DOCUMENT STATUS

Document ID: JARVIS-ARCH-005
Version: 2.0.0
Status: Architecture Specification
Canonical Modules: 18
Implementation Status: Not yet verified

This document defines the intended testing and quality strategy for JARVIS.

It does not claim that the described tests have already been implemented or executed.

All implementation and testing completion claims must be supported by actual evidence.
