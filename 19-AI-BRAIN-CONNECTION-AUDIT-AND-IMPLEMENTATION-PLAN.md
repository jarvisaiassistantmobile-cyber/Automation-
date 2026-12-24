
# JARVIS AI BRAIN CONNECTION AUDIT AND IMPLEMENTATION PLAN

Document ID: JARVIS-ARCH-019
Version: 1.0.0
Status: Audit Plan
Target Branch: main
Scope: AI Brain connection only

## 1. PURPOSE

Verify that the Android JARVIS application can communicate
with its Gemini-backed AI Brain and display actual responses.

A health endpoint alone does not prove that the AI Brain works.

## 2. CURRENT REPOSITORY FINDINGS

Inspected files:

- app/src/main/AndroidManifest.xml
- app/src/main/java/com/jarvis/assistant/JarvisApiClient.kt
- app/src/main/java/com/jarvis/assistant/MainActivity.kt
- app/build.gradle.kts
- build.gradle.kts
- settings.gradle.kts
- ocs/01-JARVIS-MASTER-VISION.md
- ocs/06-LANGUAGE-PIPELINE-IMPLEMENTATION-SPECIFICATION.md
- ocs/09-CENTRAL-ORCHESTRATION-DESIGN.md
- ocs/10-SHARED-CONTRACT-IMPLEMENTATION-PLAN.md

## 3. EXISTING API CLIENT

JarvisApiClient.kt currently contains:

- Configured backend URL.
- GET /health request.
- POST /chat request.
- JSON request containing message.
- Response parsing expecting reply.
- Connection and read timeouts.
- Background executor and main-thread callbacks.

The existence of this client does not prove that
the Android UI invokes it successfully.

## 4. ANDROID MANIFEST FINDING

The inspected AndroidManifest.xml does not contain
the INTERNET permission.

This must be addressed before verifying
network communication from the Android application.

## 5. MAIN ACTIVITY FINDING

The inspected MainActivity.kt currently displays
a basic JARVIS standby screen.

The inspected code does not show a conversation UI
calling JarvisApiClient.sendMessage().

## 6. BACKEND HEALTH FINDING

A previous health check returned:

status: ok
service: JARVIS Gemini Backend

This confirms only that the health endpoint responded.

It does not prove:

- Gemini credentials are valid.
- POST /chat works.
- A real model response is returned.
- Telugu responses work.
- Conversation history works.
- Android can reach the backend.

## 7. REQUIRED AI BRAIN CAPABILITIES

The initial Brain milestone must support:

1. Natural Telugu conversation.
2. English conversation.
3. Telugu-English mixed-language input.
4. Context-aware follow-up questions.
5. Conversation history within a session.
6. Clarification of ambiguous requests.
7. Natural and useful responses.
8. Honest uncertainty and error reporting.
9. Backend-side model configuration.
10. Secure handling of credentials and user data.

## 8. BACKEND CONTRACT VERIFICATION

Inspect the actual backend implementation and establish:

- HTTP method and route.
- Request headers.
- Request JSON schema.
- Response JSON schema.
- Error response format.
- Authentication requirements.
- Request size limits.
- Timeout behavior.
- Conversation ID behavior.
- Conversation history support.
- System instruction support.
- Language handling.
- Rate limits.

Do not assume that the current message/reply
JSON structure supports the complete Brain design.

Never put Gemini API keys in Android source code
or public repository files.

## 9. IMPLEMENTATION PHASES

### PHASE A — BACKEND VERIFICATION

A1. Inspect backend source or authorized configuration.
A2. Identify the actual /chat contract.
A3. Verify server-side Gemini credential configuration
    without exposing the credential value.
A4. Send a controlled request to /chat.
A5. Record HTTP status and response structure.
A6. Test Telugu, English, and mixed-language prompts.
A7. Test follow-up context.

Exit condition:
A real model-generated response is verified.

### PHASE B — ANDROID NETWORK READINESS

B1. Add INTERNET permission.
B2. Build the Android application.
B3. Install and run on the target phone.
B4. Test backend health from the device.
B5. Test timeout and error handling.

Exit condition:
On-device network access is verified.

### PHASE C — CONVERSATION INTEGRATION

C1. Add a conversation interface.
C2. Connect the interface to JarvisApiClient.
C3. Send messages asynchronously.
C4. Display loading, success, and error states.
C5. Prevent empty and duplicate submissions.
C6. Preserve session context according to the backend contract.
C7. Handle cancellation and lifecycle changes.

Exit condition:
A message sent from the Android UI receives
the actual backend-generated response.

### PHASE D — HUMAN CONVERSATION QUALITY

D1. Test Telugu responses.
D2. Test English responses.
D3. Test Telugu-English mixed input.
D4. Test follow-up context.
D5. Test clarification behavior.
D6. Test honest action reporting.
D7. Test natural response quality.

Exit condition:
All agreed conversation tests pass on the device.

## 10. SECURITY REQUIREMENTS

- Keep model credentials on the backend.
- Never commit API keys or access tokens.
- Do not store personal profile information in public docs.
- Use HTTPS.
- Validate request formats and sizes.
- Avoid logging sensitive conversation content.
- Apply server-side rate limiting.
- Define retention and deletion rules before persistent storage.

## 11. VERIFICATION MATRIX

| Check | Current Status |
|---|---|
| GitHub file read-back | PASS |
| Backend health | Previously PASS |
| Gemini credentials | NOT VERIFIED |
| Backend /chat | NOT TESTED |
| Android INTERNET permission | FAIL - ABSENT |
| Android UI API integration | NOT VERIFIED |
| Telugu conversation | NOT TESTED |
| English conversation | NOT TESTED |
| Mixed-language conversation | NOT TESTED |
| Conversation context | NOT TESTED |
| Natural voice interaction | NOT IN THIS MILESTONE |

## 12. ACCEPTANCE CRITERIA

AI Brain Connection can be marked PASS only when:

1. Backend health succeeds.
2. /chat returns an actual model-generated response.
3. Server-side credentials are configured securely.
4. Android INTERNET permission is present.
5. Android build succeeds.
6. The installed application reaches the backend.
7. The Android UI sends a message.
8. The actual response is displayed.
9. Telugu, English, and mixed-language tests pass.
10. Follow-up context is verified.
11. Errors and timeouts are handled correctly.

A health check alone is not sufficient.

## 13. DEFERRED FEATURES

Do not implement these in this milestone:

- General Web Search.
- YouTube Search.
- GitHub Repository Search.
- Instagram Search.
- Video understanding and frame analysis.

These features will be considered after
the AI Brain connection milestone passes.

## 14. FINAL AUDIT CONCLUSION

The repository contains an Android API client
and a configured backend URL.

A previous backend health check succeeded.

However, actual /chat behavior, Gemini credential status,
Android network permission, UI integration,
and real on-device conversation remain unverified.

AI BRAIN CONNECTION STATUS: NOT YET VERIFIED

Next action: Complete Phase A - Backend Contract Verification.

No API key or personal profile information belongs in this file.
