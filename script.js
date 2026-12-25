
"use strict";

/*
 * JARVIS HELMET HUD
 * CENTRAL AI BRAIN INTEGRATION
 *
 * Main connection:
 * HUD -> Central Brain -> Orchestrator
 *      -> Context Builder -> Reasoning Engine
 *      -> Backend Client
 *
 * This file does not directly call the AI backend.
 */

(() => {
  const $ = (id) => document.getElementById(id);

  const BRAIN_ENTRY = "./src/core/ai-brain/index.mjs";

  const state = {
    active: false,
    speechEnabled: true,
    commandCount: 0,
    requestInProgress: false,
    brainModule: null,
    brainLoading: null,
    sessionId: null
  };

  const el = {
    liveTime: $("liveTime"),
    liveDate: $("liveDate"),
    systemStatus: $("systemStatus"),
    communicationStatus: $("communicationStatus"),
    commandForm: $("commandForm"),
    commandInput: $("commandInput"),
    conversation: $("conversation"),
    moduleGrid: $("moduleGrid"),
    voiceStatus: $("voiceStatus"),
    listeningStatus: $("listeningStatus"),
    microphoneStatus: $("microphoneStatus"),
    mainStatus: $("mainStatus"),
    statusMessage: $("statusMessage"),
    brainStatus: $("brainStatus"),
    repositoryStatus: $("repositoryStatus"),
    existingFiles: $("existingFiles"),
    filesToCreate: $("filesToCreate"),
    pendingTasks: $("pendingTasks"),
    integrationStatus: $("integrationStatus"),
    projectReport: $("projectReport"),
    festivalName: $("festivalName"),
    festivalDetails: $("festivalDetails"),
    eventCount: $("eventCount"),
    eventDetails: $("eventDetails"),
    weatherStatus: $("weatherStatus"),
    locationStatus: $("locationStatus"),
    temperature: $("temperature")
  };

  const timeFormatter = new Intl.DateTimeFormat("te-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });

  const dateFormatter = new Intl.DateTimeFormat("te-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });

  function setText(element, value) {
    if (element) {
      element.textContent = String(value);
    }
  }

  function updateClock() {
    const now = new Date();

    setText(el.liveTime, timeFormatter.format(now));
    setText(el.liveDate, dateFormatter.format(now));
  }

  function addMessage(sender, message) {
    if (!el.conversation) {
      console.warn("JARVIS: Conversation container missing.");
      return;
    }

    const wrapper = document.createElement("div");

    wrapper.className =
      sender === "JARVIS"
        ? "jarvis-message"
        : "user-message";

    const heading = document.createElement("strong");
    heading.textContent = sender;

    const paragraph = document.createElement("p");
    paragraph.textContent = String(message);

    wrapper.append(heading, paragraph);
    el.conversation.appendChild(wrapper);

    el.conversation.scrollTop =
      el.conversation.scrollHeight;
  }

  function speak(message) {
    if (
      !state.speechEnabled ||
      !("speechSynthesis" in window)
    ) {
      return;
    }

    try {
      window.speechSynthesis.cancel();

      const utterance =
        new SpeechSynthesisUtterance(message);

      utterance.lang = "te-IN";
      utterance.rate = 0.95;
      utterance.pitch = 0.9;

      window.speechSynthesis.speak(utterance);

    } catch (error) {
      console.warn("JARVIS speech error:", error);
    }
  }

  function setSystemStatus(message) {
    setText(el.systemStatus, message);
    setText(el.mainStatus, message);
  }

  function activateHud() {
    if (state.active) return;

    state.active = true;

    document.body.classList.add("hud-active");

    setSystemStatus("JARVIS ACTIVE");
    setText(el.communicationStatus, "SYSTEM ACTIVE");
    setText(el.statusMessage, "JARVIS ONLINE");
    setText(el.listeningStatus, "LISTENING: READY");
    setText(el.voiceStatus, "VOICE: OUTPUT AVAILABLE");

    const greeting =
      "నమస్కారం సర్. JARVIS సిద్ధంగా ఉంది. మీ ఆదేశం కోసం ఎదురుచూస్తున్నాను.";

    addMessage("JARVIS", greeting);
    speak(greeting);
  }

  function updateModuleStatuses() {
    if (!el.moduleGrid) return;

    const modules =
      el.moduleGrid.querySelectorAll(".module-item");

    modules.forEach((module) => {
      let status =
        module.querySelector(".module-status");

      if (!status) {
        status = document.createElement("span");
        status.className = "module-status";
        module.appendChild(status);
      }

      status.textContent = "NOT CONNECTED";
    });
  }

  function showIntegrationStatus() {
    setText(el.repositoryStatus, "GITHUB API: NOT CONNECTED");
    setText(el.existingFiles, "Repository scan pending");
    setText(el.filesToCreate, "Project analysis pending");
    setText(el.pendingTasks, "Task planner integration pending");
    setText(el.integrationStatus, "Integration verification pending");

    setText(
      el.projectReport,
      "JARVIS PROJECT REPORT: Repository integration pending."
    );

    setText(el.festivalName, "Calendar integration pending");

    setText(
      el.festivalDetails,
      "Festival information requires a calendar data source."
    );

    setText(el.eventCount, "Events: Not connected");

    setText(
      el.eventDetails,
      "Reminder and calendar integration pending."
    );

    setText(el.weatherStatus, "Weather API: NOT CONNECTED");
    setText(el.locationStatus, "Location permission: NOT CONNECTED");
    setText(el.temperature, "--");

    setText(el.microphoneStatus, "VOICE: NOT CONNECTED");
    setText(el.listeningStatus, "LISTENING: OFF");

    setText(el.brainStatus, "CENTRAL BRAIN: LOADING");
  }

  function getSessionId() {
    if (state.sessionId) {
      return state.sessionId;
    }

    try {
      let saved = sessionStorage.getItem(
        "jarvis_brain_session_id"
      );

      if (!saved) {
        saved =
          "jarvis-session-" +
          Date.now() +
          "-" +
          Math.random().toString(36).slice(2);

        sessionStorage.setItem(
          "jarvis_brain_session_id",
          saved
        );
      }

      state.sessionId = saved;

    } catch (error) {
      console.warn(
        "JARVIS: Session storage unavailable.",
        error
      );

      state.sessionId =
        "jarvis-session-" + Date.now();
    }

    return state.sessionId;
  }

  function detectLanguage(message) {
    const hasTelugu =
      /[\u0C00-\u0C7F]/.test(message);

    const hasEnglish =
      /[a-zA-Z]/.test(message);

    if (hasTelugu && hasEnglish) {
      return "MIXED_TE_EN";
    }

    if (hasTelugu) {
      return "TELUGU";
    }

    if (hasEnglish) {
      return "ENGLISH";
    }

    return "UNKNOWN";
  }

  async function loadCentralBrain() {
    if (state.brainModule) {
      return state.brainModule;
    }

    if (state.brainLoading) {
      return state.brainLoading;
    }

    state.brainLoading = import(BRAIN_ENTRY)
      .then((brain) => {
        if (
          typeof brain.processBrainMessage !== "function"
        ) {
          throw new Error(
            "Central Brain public API is missing."
          );
        }

        state.brainModule = brain;

        setText(
          el.brainStatus,
          "CENTRAL BRAIN: MODULE LOADED"
        );

        console.info(
          "JARVIS Central Brain loaded.",
          brain.getBrainStatus?.()
        );

        return brain;
      })
      .catch((error) => {
        state.brainLoading = null;

        setText(
          el.brainStatus,
          "CENTRAL BRAIN: LOAD FAILED"
        );

        console.error(
          "JARVIS Central Brain loading failed:",
          error
        );

        throw error;
      });

    return state.brainLoading;
  }

  async function processWithCentralBrain(message) {
    const brain = await loadCentralBrain();

    const input = {
      message,
      language: detectLanguage(message),
      source: "TEXT",
      sessionId: getSessionId()
    };

    const result = await brain.processBrainMessage(input);

    if (!result || typeof result !== "object") {
      throw new Error(
        "Central Brain returned an invalid response."
      );
    }

    if (result.status === "FAILED") {
      throw new Error(
        result.error?.message ||
        "Central Brain processing failed."
      );
    }

    if (
      typeof result.message !== "string" ||
      !result.message.trim()
    ) {
      throw new Error(
        "Central Brain response message is empty."
      );
    }

    return result;
  }

  async function handleCommand(command) {
    const cleanCommand = command.trim();

    if (!cleanCommand) return;

    if (state.requestInProgress) {
      addMessage(
        "JARVIS",
        "ఒక్క క్షణం సర్. ప్రస్తుతం మీ ముందరి ఆదేశాన్ని ప్రాసెస్ చేస్తున్నాను."
      );
      return;
    }

    state.commandCount += 1;

    addMessage("YOU", cleanCommand);

    if (!state.active) {
      activateHud();
    }

    const normalized = cleanCommand.toLowerCase();

    if (
      normalized === "ఆపు" ||
      normalized === "stop" ||
      normalized === "వాయిస్ ఆపు"
    ) {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }

      addMessage(
        "JARVIS",
        "Voice output నిలిపివేశాను."
      );

      return;
    }

    state.requestInProgress = true;

    setSystemStatus("PROCESSING");

    setText(
      el.statusMessage,
      "CENTRAL AI BRAIN PROCESSING..."
    );

    setText(
      el.brainStatus,
      "CENTRAL BRAIN: PROCESSING"
    );

    setText(
      el.communicationStatus,
      "BRAIN REQUEST ACTIVE"
    );

    if (el.commandInput) {
      el.commandInput.disabled = true;
    }

    try {
      const result =
        await processWithCentralBrain(cleanCommand);

      addMessage("JARVIS", result.message);
      speak(result.message);

      setSystemStatus("JARVIS ACTIVE");

      setText(
        el.statusMessage,
        "CENTRAL BRAIN RESPONSE RECEIVED"
      );

      setText(
        el.brainStatus,
        "CENTRAL BRAIN: RESPONSE RECEIVED"
      );

      setText(
        el.communicationStatus,
        "CENTRAL BRAIN CONNECTED"
      );

      console.info(
        "JARVIS Brain response:",
        {
          requestId: result.requestId,
          status: result.status,
          intent: result.intent,
          metadata: result.metadata
        }
      );

    } catch (error) {
      console.error(
        "JARVIS Central Brain error:",
        error
      );

      const errorMessage =
        "క్షమించండి సర్. Central AI Brainలో సమస్య వచ్చింది: " +
        error.message;

      addMessage("JARVIS", errorMessage);

      setSystemStatus("BRAIN CONNECTION ERROR");

      setText(
        el.statusMessage,
        "CENTRAL BRAIN REQUEST FAILED"
      );

      setText(
        el.brainStatus,
        "CENTRAL BRAIN: ERROR"
      );

      setText(
        el.communicationStatus,
        "BRAIN ERROR"
      );

    } finally {
      state.requestInProgress = false;

      if (el.commandInput) {
        el.commandInput.disabled = false;
        el.commandInput.focus();
      }
    }
  }

  function setupCommandForm() {
    if (!el.commandForm || !el.commandInput) {
      console.error(
        "JARVIS: Command form or input is missing."
      );
      return;
    }

    el.commandForm.addEventListener(
      "submit",
      (event) => {
        event.preventDefault();

        const command =
          el.commandInput.value.trim();

        if (!command) return;

        el.commandInput.value = "";

        handleCommand(command);
      }
    );
  }

  function setupKeyboardWakeCommand() {
    document.addEventListener(
      "keydown",
      (event) => {
        if (
          event.ctrlKey &&
          event.key.toLowerCase() === "j"
        ) {
          event.preventDefault();
          activateHud();
        }
      }
    );
  }

  function initialize() {
    updateClock();

    window.setInterval(updateClock, 1000);

    updateModuleStatuses();
    showIntegrationStatus();

    setupCommandForm();
    setupKeyboardWakeCommand();

    setSystemStatus("SYSTEM STANDBY");

    /*
     * Load the Brain at startup.
     * Backend health is not assumed here.
     */

    loadCentralBrain().catch((error) => {
      console.error(
        "JARVIS startup Brain error:",
        error
      );
    });

    console.info(
      "JARVIS HUD initialized."
    );

    console.info(
      "Central Brain entry:",
      BRAIN_ENTRY
    );
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initialize,
      { once: true }
    );
  } else {
    initialize();
  }
})();
