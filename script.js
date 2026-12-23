
"use strict";

/*
 * JARVIS Helmet HUD
 * Frontend prototype — real phone, weather, calendar,
 * notification and GitHub integrations are not connected yet.
 */

(() => {
  const $ = (id) => document.getElementById(id);

  const elements = {
    liveTime: $("liveTime"),
    liveDate: $("liveDate"),
    systemStatus: $("systemStatus"),
    festivalName: $("festivalName"),
    existingFiles: $("existingFiles"),
    commandForm: $("commandForm"),
    moduleGrid: $("moduleGrid")
  };

  const state = {
    active: false,
    speechEnabled: true,
    commandCount: 0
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

  function updateClock() {
    const now = new Date();

    if (elements.liveTime) {
      elements.liveTime.textContent = timeFormatter.format(now);
    }

    if (elements.liveDate) {
      elements.liveDate.textContent = dateFormatter.format(now);
    }
  }

  function setStatus(message) {
    if (elements.systemStatus) {
      elements.systemStatus.textContent = message;
    }
  }

  function activateHud() {
    state.active = true;

    document.body.classList.add("hud-active");
    setStatus("JARVIS ACTIVE");

    showMessage("JARVIS", "నమస్కారం సర్. JARVIS సిద్ధంగా ఉంది.");

    speak("నమస్కారం సర్. జార్విస్ సిద్ధంగా ఉంది.");
  }

  function showMessage(sender, message) {
    const output = $("conversationOutput");

    if (!output) {
      console.info(`[${sender}] ${message}`);
      return;
    }

    const item = document.createElement("div");
    item.className = "conversation-message";

    const heading = document.createElement("strong");
    heading.textContent = sender;

    const content = document.createElement("p");
    content.textContent = message;

    item.append(heading, content);
    output.appendChild(item);
    output.scrollTop = output.scrollHeight;
  }

  function speak(message) {
    if (!state.speechEnabled || !("speechSynthesis" in window)) {
      return;
    }

    try {
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(message);
      utterance.lang = "te-IN";
      utterance.rate = 0.95;
      utterance.pitch = 0.9;

      window.speechSynthesis.speak(utterance);
    } catch (error) {
      console.warn("Speech output unavailable:", error);
    }
  }

  function updateModuleStatuses() {
    if (!elements.moduleGrid) return;

    const modules = elements.moduleGrid.querySelectorAll(
      ".module-item"
    );

    modules.forEach((module) => {
      if (!module.querySelector(".module-status")) {
        const status = document.createElement("span");
        status.className = "module-status";
        status.textContent = "NOT CONNECTED";
        module.appendChild(status);
      }
    });
  }

  function showIntegrationNotice() {
    if (elements.existingFiles) {
      elements.existingFiles.textContent =
        "GitHub repository connection pending";
    }

    if (elements.festivalName) {
      elements.festivalName.textContent =
        "Calendar integration pending";
    }

    const notification = $("notificationStatus");

    if (notification) {
      notification.textContent =
        "Android notification permission and integration pending";
    }

    const weather = $("weatherStatus");

    if (weather) {
      weather.textContent =
        "Live weather connection pending";
    }
  }

  function getReply(command) {
    const text = command.toLowerCase().trim();

    if (
      text === "hey jarvis" ||
      text === "jarvis" ||
      text === "హే జార్విస్" ||
      text === "జార్విస్"
    ) {
      activateHud();
      return null;
    }

    if (
      text.includes("hello") ||
      text.includes("హలో") ||
      text.includes("నమస్కారం")
    ) {
      return "నమస్కారం సర్. మీ ఆదేశం కోసం సిద్ధంగా ఉన్నాను.";
    }

    if (
      text.includes("time") ||
      text.includes("సమయం") ||
      text.includes("టైమ్")
    ) {
      return `ప్రస్తుత సమయం ${timeFormatter.format(new Date())}.`;
    }

    if (
      text.includes("date") ||
      text.includes("తేదీ")
    ) {
      return `ఈరోజు తేదీ ${dateFormatter.format(new Date())}.`;
    }

    if (
      text.includes("status") ||
      text.includes("స్టేటస్")
    ) {
      return "JARVIS HUD నడుస్తోంది. External integrations ఇంకా కనెక్ట్ కాలేదు.";
    }

    if (
      text.includes("notification") ||
      text.includes("నోటిఫికేషన్")
    ) {
      return "ఫోన్ నోటిఫికేషన్ల కోసం Android integration మరియు అనుమతులు అవసరం.";
    }

    if (
      text.includes("weather") ||
      text.includes("వాతావరణం")
    ) {
      return "Live weather సమాచారం కోసం weather service integration అవసరం.";
    }

    if (
      text.includes("github") ||
      text.includes("files") ||
      text.includes("ఫైల్స్")
    ) {
      return "GitHub repository API connection ఇంకా చేయలేదు. ప్రస్తుతం ఫైళ్లను ప్రత్యక్షంగా చదవలేను.";
    }

    if (
      text.includes("stop") ||
      text.includes("ఆపు")
    ) {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }

      return "Voice output నిలిపివేశాను.";
    }

    return "మీ command అందింది. దీన్ని నిజంగా అమలు చేయడానికి AI Brain మరియు Tool Integration ఇంకా కనెక్ట్ చేయాలి.";
  }

  function handleCommand(command) {
    const cleanCommand = command.trim();

    if (!cleanCommand) return;

    state.commandCount += 1;

    showMessage("YOU", cleanCommand);

    const reply = getReply(cleanCommand);

    if (reply) {
      showMessage("JARVIS", reply);
      speak(reply);
    }
  }

  function setupCommandForm() {
    const form = elements.commandForm;

    if (!form) {
      console.warn("Command form not found.");
      return;
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const input =
        $("commandInput") ||
        form.querySelector('input[type="text"]') ||
        form.querySelector("textarea");

      if (!input) return;

      handleCommand(input.value);
      input.value = "";
    });
  }

  function setupWakeButton() {
    const button = $("activateJarvis");

    if (!button) return;

    button.addEventListener("click", activateHud);
  }

  function initialize() {
    updateClock();
    window.setInterval(updateClock, 1000);

    updateModuleStatuses();
    showIntegrationNotice();

    setupCommandForm();
    setupWakeButton();

    setStatus("SYSTEM STANDBY");

    console.info("JARVIS HUD frontend initialized.");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize, {
      once: true
    });
  } else {
    initialize();
  }
})();
