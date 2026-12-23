"use strict";

/*
 * JARVIS HELMET HUD
 * Gemini AI connected frontend
 *
 * Backend:
 * https://jarvis-gemini-backend.comeing127.workers.dev
 *
 * API key must remain on the backend.
 */

(() => {
  const API_URL =
    "https://jarvis-gemini-backend.comeing127.workers.dev/chat";

  const $ = (id) => document.getElementById(id);

  const state = {
    active: false,
    speechEnabled: true,
    commandCount: 0,
    requestInProgress: false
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
      console.warn("Conversation container is missing.");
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
      console.warn("Speech output unavailable:", error);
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

    setText(el.brainStatus, "GEMINI CONNECTION: NOT TESTED");
  }

  async function askGemini(message) {
    const controller = new AbortController();

    const timeout = window.setTimeout(() => {
      controller.abort();
    }, 30000);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: message
        }),
        signal: controller.signal
      });

      const rawText = await response.text();

      let data;

      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error(
          "Backend returned an invalid JSON response."
        );
      }

      if (!response.ok) {
        const backendMessage =
          data.error ||
          data.message ||
          `Backend HTTP error ${response.status}`;

        throw new Error(backendMessage);
      }

      if (
        !data ||
        typeof data.reply !== "string" ||
        !data.reply.trim()
      ) {
        throw new Error(
          "Backend response does not contain a valid reply."
        );
      }

      return data.reply.trim();

    } catch (error) {
      if (error.name === "AbortError") {
        throw new Error(
          "Gemini request timed out. Please try again."
        );
      }

      if (error instanceof TypeError) {
        throw new Error(
          "Backend connection failed. Check network and Worker CORS settings."
        );
      }

      throw error;

    } finally {
      window.clearTimeout(timeout);
    }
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

      addMessage("JARVIS", "Voice output నిలిపివేశాను.");
      return;
    }

    state.requestInProgress = true;

    setSystemStatus("PROCESSING");
    setText(el.statusMessage, "CONTACTING GEMINI AI...");
    setText(el.brainStatus, "GEMINI: PROCESSING");
    setText(el.communicationStatus, "AI REQUEST ACTIVE");

    if (el.commandInput) {
      el.commandInput.disabled = true;
    }

    try {
      const reply = await askGemini(cleanCommand);

      addMessage("JARVIS", reply);
      speak(reply);

      setSystemStatus("JARVIS ACTIVE");
      setText(el.statusMessage, "GEMINI RESPONSE RECEIVED");
      setText(el.brainStatus, "GEMINI: RESPONSE RECEIVED");
      setText(el.communicationStatus, "AI CONNECTED");

    } catch (error) {
      console.error("JARVIS Gemini error:", error);

      const errorMessage =
        "క్షమించండి సర్. AI కనెక్షన్‌లో సమస్య వచ్చింది: " +
        error.message;

      addMessage("JARVIS", errorMessage);

      setSystemStatus("AI CONNECTION ERROR");
      setText(el.statusMessage, "GEMINI REQUEST FAILED");
      setText(el.brainStatus, "GEMINI: ERROR");
      setText(el.communicationStatus, "BACKEND ERROR");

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
      console.error("Command form or input is missing.");
      return;
    }

    el.commandForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const command = el.commandInput.value.trim();

      if (!command) return;

      el.commandInput.value = "";

      handleCommand(command);
    });
  }

  function setupKeyboardWakeCommand() {
    document.addEventListener("keydown", (event) => {
      if (
        event.ctrlKey &&
        event.key.toLowerCase() === "j"
      ) {
        event.preventDefault();
        activateHud();
      }
    });
  }

  function initialize() {
    updateClock();

    window.setInterval(updateClock, 1000);

    updateModuleStatuses();
    showIntegrationStatus();

    setupCommandForm();
    setupKeyboardWakeCommand();

    setSystemStatus("SYSTEM STANDBY");

    console.info("JARVIS HUD initialized.");
    console.info("Gemini API endpoint configured:", API_URL);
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
