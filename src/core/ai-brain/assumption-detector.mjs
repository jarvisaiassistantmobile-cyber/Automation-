
/**
 * JARVIS AI BRAIN
 * MODULE: ASSUMPTION DETECTOR
 *
 * Responsibility:
 * 1. Identify missing information in user requests.
 * 2. Detect possible assumptions without treating them as facts.
 * 3. Use Telugu, English and mixed-language patterns.
 * 4. Recommend clarification when an assumption is risky.
 *
 * SECURITY:
 * This module never executes actions.
 * It never converts an assumption into a confirmed fact.
 */

export class AssumptionDetectorError extends Error {
  constructor(message, code = "ASSUMPTION_DETECTOR_ERROR") {
    super(message);
    this.name = "AssumptionDetectorError";
    this.code = code;
  }
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

const RULES = Object.freeze([
  {
    id: "MISSING_TARGET",
    pattern: /\b(open|close|delete|edit|update|send|move)\b/i,
    tePattern: /(ఓపెన్ చేయి|తెరువు|డిలీట్ చేయి|తొలగించు|ఎడిట్ చేయి|పంపు)/i,
    question: "Which specific app, file, item or target do you mean?",
    questionTe: "ఏ యాప్, ఫైల్ లేదా అంశం గురించి చెబుతున్నావు?"
  },
  {
    id: "MISSING_RECIPIENT",
    pattern: /\b(send|message|email|share)\b/i,
    tePattern: /(మెసేజ్ పంపు|ఈమెయిల్ పంపు|షేర్ చేయి)/i,
    question: "Who should receive it?",
    questionTe: "దీన్ని ఎవరికి పంపాలి?"
  },
  {
    id: "MISSING_TIME",
    pattern: /\b(schedule|remind|alarm|automatically|every day)\b/i,
    tePattern: /(షెడ్యూల్|రిమైండర్|అలారం|ప్రతిరోజు|రోజూ)/i,
    question: "What time or schedule should be used?",
    questionTe: "ఏ సమయానికి లేదా ఏ షెడ్యూల్ ప్రకారం చేయాలి?"
  },
  {
    id: "MISSING_LOCATION",
    pattern: /\b(navigate|directions|nearby|route)\b/i,
    tePattern: /(దారి చూపు|నావిగేషన్|దగ్గరలో|రూట్ చూపు)/i,
    question: "What location should be used?",
    questionTe: "ఏ లొకేషన్‌ను ఉపయోగించాలి?"
  },
  {
    id: "MISSING_DEVICE_TARGET",
    pattern: /\b(turn on|turn off|enable|disable|change)\b/i,
    tePattern: /(ఆన్ చేయి|ఆఫ్ చేయి|పెంచు|తగ్గించు|మార్చు)/i,
    question: "Which device setting or control do you mean?",
    questionTe: "ఏ ఫోన్ సెట్టింగ్‌ను మార్చాలి?"
  }
]);

function hasAnswer(message, rule) {
  const text = message.toLowerCase();

  switch (rule.id) {
    case "MISSING_TARGET":
      return /\b(app|application|file|camera|settings|photos|browser|whatsapp)\b/i.test(text)
        || /(యాప్|ఫైల్|కెమెరా|సెట్టింగ్స్|వాట్సాప్)/i.test(text);

    case "MISSING_RECIPIENT":
      return /\b(to|for|him|her|me|mom|dad|friend|contact)\b/i.test(text)
        || /(కు|కి|అమ్మకు|నాన్నకు|స్నేహితుడికి)/i.test(text);

    case "MISSING_TIME":
      return /\b(at|every|daily|morning|evening|night|\d{1,2}(:\d{2})?)\b/i.test(text)
        || /(గంటలకు|ఉదయం|సాయంత్రం|రాత్రి|ప్రతిరోజు)/i.test(text);

    case "MISSING_LOCATION":
      return /\b(to|from|near|at|in)\s+\w+/i.test(text)
        || /(హైదరాబాద్|మహబూబ్‌నగర్|ఇంటి దగ్గర|ఆఫీస్ దగ్గర)/i.test(text);

    case "MISSING_DEVICE_TARGET":
      return /\b(wifi|wi-fi|bluetooth|brightness|volume|mobile data|airplane mode|torch|flashlight)\b/i.test(text)
        || /(వై.?ఫై|బ్లూటూత్|బ్రైట్‌నెస్|వాల్యూమ్|మొబైల్ డేటా|టార్చ్)/i.test(text);

    default:
      return false;
  }
}

export class AssumptionDetector {
  analyze(input = {}) {
    if (!input || typeof input !== "object" || Array.isArray(input)) {
      throw new AssumptionDetectorError("Input must be an object.", "INVALID_INPUT");
    }

    if (!isNonEmptyString(input.message)) {
      throw new AssumptionDetectorError("Message is required.", "EMPTY_MESSAGE");
    }

    const message = input.message.trim();
    const language = String(input.language ?? "UNKNOWN").toUpperCase();

    const candidates = [];

    for (const rule of RULES) {
      const matched =
        rule.pattern.test(message) ||
        rule.tePattern.test(message);

      if (!matched || hasAnswer(message, rule)) {
        continue;
      }

      candidates.push(Object.freeze({
        id: rule.id,
        type: "MISSING_INFORMATION",
        description: "The request may be missing required information.",
        question: language === "TELUGU"
          ? rule.questionTe
          : rule.question,
        questionTe: rule.questionTe,
        requiresConfirmation: true,
        confirmed: false
      }));
    }

    return Object.freeze({
      analyzed: true,
      assumptions: Object.freeze(candidates),
      clarificationRequired: candidates.length > 0,
      count: candidates.length
    });
  }
}

export function createAssumptionDetector() {
  return new AssumptionDetector();
}

export const assumptionDetector = createAssumptionDetector();

export function detectAssumptions(input) {
  return assumptionDetector.analyze(input);
}
