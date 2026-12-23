
"use strict";

/*
 * JARVIS HELMET HUD
 * Frontend interaction layer
 *
 * Prototype only:
 * Real AI, Android controls, notifications,
 * weather and GitHub API integrations are pending.
 */

(() => {
  const $ = (id) => document.getElementById(id);

  const state = {
    active: false,
    speechEnabled: true,
    commandCount: 0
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
      element.textContent = value;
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
    paragraph.textContent = message;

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
    setText(
      el.repositoryStatus,
      "GITHUB API: NOT CONNECTED"
    );

    setText(
      el.existingFiles,
      "Repository scan pending"
    );

    setText(
      el.filesToCreate,
      "Project analysis pending"
    );

    setText(
      el.pendingTasks,
      "Task planner integration pending"
    );

    setText(
      el.integrationStatus,
      "Integration verification pending"
    );

    setText(
      el.projectReport,
      "JARVIS PROJECT REPORT: Live repository access is not connected."
    );

    setText(
      el.festivalName,
      "Calendar integration pending"
    );

    setText(
      el.festivalDetails,
      "Festival information requires a calendar data source."
    );

    setText(
      el.eventCount,
      "Events: Not connected"
    );

    setText(
      el.eventDetails,
      "Reminder and calendar integration pending."
    );

    setText(
      el.weatherStatus,
      "Weather API: NOT CONNECTED"
    );

    setText(
      el.locationStatus,
      "Location permission: NOT CONNECTED"
    );

    setText(
      el.temperature,
      "--"
    );

    setText(
      el.microphoneStatus,
      "VOICE: NOT CONNECTED"
    );

    setText(
      el.listeningStatus,
      "LISTENING: OFF"
    );

    setText(
      el.brainStatus,
      "AI BRAIN: NOT CONNECTED"
    );
  }

  function getReply(command) {
    const value = command.trim().toLowerCase();

    if (
      value === "hey jarvis" ||
      value === "jarvis" ||
      value === "హే జార్విస్" ||
      value === "జార్విస్"
    ) {
      activateHud();
      return null;
    }

    if (
      value.includes("నమస్కారం") ||
      value.includes("హలో") ||
      value.includes("hello")
    ) {
      return "నమస్కారం సర్. నేను సిద్ధంగా ఉన్నాను.";
    }

    if (
      value.includes("సమయం") ||
      value.includes("time") ||
      value.includes("టైమ్")
    ) {
      return "ప్రస్తుత సమయం " +
        timeFormatter.format(new Date());
    }

    if (
      value.includes("తేదీ") ||
      value.includes("date")
    ) {
      return "ఈరోజు తేదీ " +
        dateFormatter.format(new Date());
    }

    if (
      value.includes("స్టేటస్") ||
      value.includes("status")
    ) {
      return "JARVIS HUD నడుస్తోంది. AI Brain మరియు external integrations ఇంకా కనెక్ట్ కాలేదు.";
    }

    if (
      value.includes("నోటిఫికేషన్") ||
      value.includes("notification")
    ) {
      return "ఫోన్ నోటిఫికేషన్లు చదవడానికి Android notification integration మరియు అనుమతులు అవసరం.";
    }

    if (
      value.includes("వాతావరణం") ||
      value.includes("weather")
    ) {
      return "Live weather సమాచారం కోసం weather API integration అవసరం.";
    }

    if (
      value.includes("github") ||
      value.includes("ఫైల్స్") ||
      value.includes("files")
    ) {
      return "GitHub API ఇంకా కనెక్ట్ కాలేదు. Repository ఫైళ్లను ప్రత్యక్షంగా చదవలేను.";
    }

    if (
      value.includes("ఆపు") ||
      value.includes("stop")
    ) {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }

      return "Voice output నిలిపివేశాను.";
    }

    return "మీ ఆదేశం అందింది. దీన్ని నిజంగా అమలు చేయడానికి AI Brain మరియు Automation Engine integration అవసరం.";
  }

  function handleCommand(command) {
    const cleanCommand = command.trim();

    if (!cleanCommand) return;

    state.commandCount += 1;

    addMessage("YOU", cleanCommand);

    if (!state.active) {
      activateHud();
    }

    const reply = getReply(cleanCommand);

    if (reply) {
      addMessage("JARVIS", reply);
      speak(reply);
    }
  }

  function setupCommandForm() {
    if (!el.commandForm || !el.commandInput) {
      console.error("Command form or input is missing.");
      return;
    }

    el.commandForm.addEventListener(
      "submit",
      (event) => {
        event.preventDefault();

        const command = el.commandInput.value;

        handleCommand(command);

        el.commandInput.value = "";
        el.commandInput.focus();
      }
    );
  }

  function setupKeyboardWakeCommand() {
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;

      const target = event.target;

      if (
        target === el.commandInput ||
        target?.tagName === "TEXTAREA"
      ) {
        return;
      }

      // Keyboard shortcut: Ctrl + J
      if (event.ctrlKey && event.key.toLowerCase() === "j") {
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

    console.info("JARVIS HUD initialized successfully.");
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
