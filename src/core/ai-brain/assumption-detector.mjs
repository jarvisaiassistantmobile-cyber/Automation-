/**
 * JARVIS AI BRAIN
 * MODULE: ASSUMPTION DETECTOR
 * VERSION: 1.2.0
 *
 * RESPONSIBILITIES:
 * 1. Detect missing information.
 * 2. Identify incomplete user requests.
 * 3. Support Telugu, English and mixed language.
 * 4. Recognize generic app names and targets.
 * 5. Avoid unnecessary clarification questions.
 * 6. Never treat assumptions as confirmed facts.
 *
 * SECURITY:
 * This module never executes actions.
 * It never converts an assumption into a fact.
 */

export class AssumptionDetectorError extends Error {
  constructor(message, code = "ASSUMPTION_DETECTOR_ERROR") {
    super(message);
    this.name = "AssumptionDetectorError";
    this.code = code;
  }
}

/* -----------------------------------------
   BASIC HELPERS
----------------------------------------- */

function isNonEmptyString(value) {
  return (
    typeof value === "string" &&
    value.trim().length > 0
  );
}

function normalizeText(value) {
  return value
    .normalize("NFC")
    .trim()
    .replace(/\s+/g, " ");
}

/* -----------------------------------------
   TARGET DETECTION
----------------------------------------- */

function hasEnglishTarget(message) {
  return /\b(?:open|close|delete|edit|update|move|launch|start|stop)\b\s+(?:(?:the|my|a|an)\s+)?[a-z0-9][a-z0-9._-]*/i.test(
    message
  );
}

function hasTeluguTarget(message) {
  return /(?:ఓపెన్ చేయి|తెరువు|మూసేయి|మూసివేయి|డిలీట్ చేయి|తొలగించు|ఎడిట్ చేయి|ప్రారంభించు)\s*[\p{L}\p{N}][\p{L}\p{N}._-]*/u.test(
    message
  );
}

/* -----------------------------------------
   DETECTION RULES
----------------------------------------- */

const RULES = Object.freeze([
  {
    id: "MISSING_TARGET",

    pattern:
      /\b(open|close|delete|edit|update|move|launch|start|stop)\b/i,

    tePattern:
      /(ఓపెన్ చేయి|తెరువు|మూసేయి|మూసివేయి|డిలీట్ చేయి|తొలగించు|ఎడిట్ చేయి|ప్రారంభించు)/i,

    question:
      "Which specific app, file, item or target do you mean?",

    questionTe:
      "ఏ యాప్, ఫైల్ లేదా అంశం గురించి చెబుతున్నావు?"
  },

  {
    id: "MISSING_RECIPIENT",

    pattern:
      /\b(send|message|email|share)\b/i,

    tePattern:
      /(మెసేజ్ పంపు|సందేశం పంపు|ఈమెయిల్ పంపు|షేర్ చేయి|పంపు)/i,

    question:
      "Who should receive it?",

    questionTe:
      "దీన్ని ఎవరికి పంపాలి?"
  },

  {
    id: "MISSING_TIME",

    pattern:
      /\b(schedule|remind|alarm|automatically|every day|every morning|every night)\b/i,

    tePattern:
      /(షెడ్యూల్|రిమైండర్|అలారం|ప్రతిరోజు|రోజూ|సమయానికి)/i,

    question:
      "What time or schedule should be used?",

    questionTe:
      "ఏ సమయానికి లేదా ఏ షెడ్యూల్ ప్రకారం చేయాలి?"
  },

  {
    id: "MISSING_LOCATION",

    pattern:
      /\b(navigate|directions|nearby|route|go to|travel to)\b/i,

    tePattern:
      /(దారి చూపు|నావిగేషన్|దగ్గరలో|రూట్ చూపు|వెళ్లాలి|వెళ్ళాలి)/i,

    question:
      "What location should be used?",

    questionTe:
      "ఏ లొకేషన్‌కు వెళ్లాలి?"
  },

  {
    id: "MISSING_DEVICE_TARGET",

    pattern:
      /\b(turn on|turn off|enable|disable|switch on|switch off|change)\b/i,

    tePattern:
      /(ఆన్ చేయి|ఆఫ్ చేయి|పెంచు|తగ్గించు|మార్చు)/i,

    question:
      "Which device setting or control do you mean?",

    questionTe:
      "ఏ ఫోన్ సెట్టింగ్‌ను మార్చాలి?"
  }
]);

/* -----------------------------------------
   ANSWER DETECTION
----------------------------------------- */

function hasAnswer(message, rule) {
  const text = message.toLowerCase();

  switch (rule.id) {

    case "MISSING_TARGET":
      return (
        hasEnglishTarget(message) ||
        hasTeluguTarget(message) ||
        /\b(app|application|file|camera|settings|photos|browser|whatsapp|gmail|youtube|phone|music|maps)\b/i.test(text) ||
        /(యాప్|ఫైల్|కెమెరా|సెట్టింగ్స్|వాట్సాప్|జీమెయిల్|యూట్యూబ్|ఫోన్|మ్యాప్స్)/i.test(text)
      );

    case "MISSING_RECIPIENT":
      return (
        /\b(to|for)\s+[a-z][a-z0-9_-]*/i.test(text) ||
        /\b(mom|mother|dad|father|friend|contact|him|her)\b/i.test(text) ||
        /\b\d{10}\b/.test(text) ||
        /(కు|కి|అమ్మకు|నాన్నకు|స్నేహితుడికి|ఫ్రెండ్‌కు)/i.test(text)
      );

    case "MISSING_TIME":
      return (
        /\b(at|every|daily|morning|evening|night)\b/i.test(text) ||
        /\b\d{1,2}(?::\d{2})?\s*(am|pm)?\b/i.test(text) ||
        /(గంటలకు|ఉదయం|సాయంత్రం|రాత్రి|ప్రతిరోజు|రోజూ)/i.test(text)
      );

    case "MISSING_LOCATION":
      return (
        /\b(to|from|near|at|in)\s+[a-z][a-z0-9_-]*/i.test(text) ||
        /(హైదరాబాద్|మహబూబ్‌నగర్|ఇంటి దగ్గర|ఆఫీస్ దగ్గర)/i.test(text)
      );

    case "MISSING_DEVICE_TARGET":
      return (
        /\b(wifi|wi-fi|bluetooth|brightness|volume|mobile data|airplane mode|torch|flashlight|hotspot|location|rotation)\b/i.test(text) ||
        /(వై.?ఫై|బ్లూటూత్|బ్రైట్‌నెస్|వాల్యూమ్|మొబైల్ డేటా|టార్చ్|హాట్‌స్పాట్|లొకేషన్)/i.test(text)
      );

    default:
      return false;
  }
}

/* -----------------------------------------
   ASSUMPTION DETECTOR
----------------------------------------- */

export class AssumptionDetector {

  analyze(input = {}) {

    if (
      !input ||
      typeof input !== "object" ||
      Array.isArray(input)
    ) {
      throw new AssumptionDetectorError(
        "Input must be an object.",
        "INVALID_INPUT"
      );
    }

    if (!isNonEmptyString(input.message)) {
      throw new AssumptionDetectorError(
        "Message is required.",
        "EMPTY_MESSAGE"
      );
    }

    const message = normalizeText(input.message);

    const language = String(
      input.language ?? "UNKNOWN"
    ).toUpperCase();

    const candidates = [];

    for (const rule of RULES) {

      const matched =
        rule.pattern.test(message) ||
        rule.tePattern.test(message);

      if (!matched) {
        continue;
      }

      if (hasAnswer(message, rule)) {
        continue;
      }

      candidates.push(
        Object.freeze({

          id: rule.id,

          type: "MISSING_INFORMATION",

          description:
            "The request may be missing required information.",

          question:
            language === "TELUGU"
              ? rule.questionTe
              : rule.question,

          questionTe: rule.questionTe,

          requiresConfirmation: true,

          confirmed: false

        })
      );
    }

    // Prevent duplicate clarification entries.
    const uniqueCandidates = [
      ...new Map(
        candidates.map(item => [
          item.id,
          item
        ])
      ).values()
    ];

    return Object.freeze({

      analyzed: true,

      assumptions: Object.freeze(
        uniqueCandidates
      ),

      clarificationRequired:
        uniqueCandidates.length > 0,

      count: uniqueCandidates.length

    });
  }
}

/* -----------------------------------------
   FACTORY
----------------------------------------- */

export function createAssumptionDetector() {
  return new AssumptionDetector();
}

/* -----------------------------------------
   DEFAULT INSTANCE
----------------------------------------- */

export const assumptionDetector =
  createAssumptionDetector();

/* -----------------------------------------
   PUBLIC FUNCTION
----------------------------------------- */

export function detectAssumptions(input) {
  return assumptionDetector.analyze(input);
}
