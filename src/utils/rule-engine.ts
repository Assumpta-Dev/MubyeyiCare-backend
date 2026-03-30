// src/utils/rule-engine.ts
import { RuleEngineInput, RuleEngineOutput } from "../types/health.types";
import { AlertLevel } from "../types/common.types";

// ─────────────────────────────────────────────────────────────
// MubyeyiCare Rule Engine
// Evaluates symptoms + context → alert level + actions
// Based on WHO danger signs for maternal & child health
// ─────────────────────────────────────────────────────────────

type Rule = {
  name: string;
  condition: (_input: RuleEngineInput) => boolean;
  output: Partial<RuleEngineOutput>;
};

const RULES: Rule[] = [
  // ── CRITICAL: Immediate emergency ──────────────────────
  {
    name: "Bleeding + Pain (Miscarriage/Placenta risk)",
    condition: (_input) =>
      _input.symptoms.includes("bleeding") && _input.symptoms.includes("pain"),
    output: {
      alertLevel: "CRITICAL",
      message:
        "🚨 URGENT: Bleeding with pain may indicate a serious complication. Go to the nearest health center IMMEDIATELY.",
      triggerSpecialist: true,
      triggerMentalHealth: false,
    },
  },
  {
    name: "Severe headache + blurred vision (Pre-eclampsia)",
    condition: (_input) =>
      _input.symptoms.includes("severe_headache") &&
      _input.symptoms.includes("blurred_vision"),
    output: {
      alertLevel: "CRITICAL",
      message:
        "🚨 URGENT: Severe headache with blurred vision may be pre-eclampsia. Seek emergency care NOW.",
      triggerSpecialist: true,
      triggerMentalHealth: false,
    },
  },
  {
    name: "Convulsions (Eclampsia)",
    condition: (_input) => _input.symptoms.includes("convulsions"),
    output: {
      alertLevel: "CRITICAL",
      message:
        "🚨 EMERGENCY: Convulsions during pregnancy. Call 912 or rush to hospital immediately.",
      triggerSpecialist: true,
      triggerMentalHealth: false,
    },
  },

  // ── HIGH: Needs same-day attention ─────────────────────
  {
    name: "Fever + difficulty breathing",
    condition: (_input) =>
      _input.symptoms.includes("fever") &&
      _input.symptoms.includes("difficulty_breathing"),
    output: {
      alertLevel: "HIGH",
      message:
        "⚠️ Fever with breathing difficulty needs urgent attention. Visit a health worker today.",
      triggerSpecialist: true,
      triggerMentalHealth: false,
    },
  },
  {
    name: "Reduced fetal movement (Third trimester)",
    condition: (_input) =>
      _input.symptoms.includes("reduced_fetal_movement") &&
      _input.pregnancyStage === "THIRD_TRIMESTER",
    output: {
      alertLevel: "HIGH",
      message:
        "⚠️ Reduced baby movement in the third trimester. Please see a midwife or doctor today.",
      triggerSpecialist: true,
      triggerMentalHealth: false,
    },
  },
  {
    name: "Severe vomiting (Hyperemesis)",
    condition: (_input) =>
      _input.symptoms.includes("severe_vomiting") &&
      _input.symptoms.includes("dehydration"),
    output: {
      alertLevel: "HIGH",
      message:
        "⚠️ Severe vomiting and dehydration detected. You may need IV fluids. Please visit a clinic.",
      triggerSpecialist: false,
      triggerMentalHealth: false,
    },
  },

  // ── MEDIUM: Monitor + guidance ─────────────────────────
  {
    name: "Nausea only (Morning sickness)",
    condition: (_input) =>
      _input.symptoms.includes("nausea") &&
      !_input.symptoms.includes("severe_vomiting"),
    output: {
      alertLevel: "MEDIUM",
      message:
        "Nausea is common in early pregnancy. Try eating small, frequent meals and staying hydrated.",
      triggerSpecialist: false,
      triggerMentalHealth: false,
      nutritionTip:
        "Eat dry crackers or plain rice before getting out of bed in the morning.",
    },
  },
  {
    name: "Swollen feet (Oedema)",
    condition: (_input) =>
      _input.symptoms.includes("swollen_feet") &&
      !_input.symptoms.includes("severe_headache"),
    output: {
      alertLevel: "MEDIUM",
      message:
        "Mild swelling is common. Rest with feet elevated. If swelling is sudden or severe, seek care.",
      triggerSpecialist: false,
      triggerMentalHealth: false,
    },
  },

  // ── Mental health triggers ──────────────────────────────
  {
    name: "High stress mood",
    condition: (_input) =>
      _input.mood === "STRESSED" || _input.mood === "ANXIOUS",
    output: {
      alertLevel: "LOW",
      message:
        "We noticed you are feeling stressed. Let us guide you through a calming exercise.",
      triggerMentalHealth: true,
      triggerSpecialist: false,
    },
  },
  {
    name: "Sad mood with symptoms",
    condition: (_input) => _input.mood === "SAD" && _input.symptoms.length > 0,
    output: {
      alertLevel: "MEDIUM",
      message:
        "You are feeling unwell and sad. You deserve care. Please reach out to a health worker.",
      triggerMentalHealth: true,
      triggerSpecialist: true,
    },
  },
];

export class RuleEngine {
  static evaluate(input: RuleEngineInput): RuleEngineOutput {
    const ALERT_ORDER: AlertLevel[] = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

    let result: RuleEngineOutput = {
      alertLevel: "LOW",
      message: "No immediate concerns. Continue monitoring.",
      triggerMentalHealth: false,
      triggerSpecialist: false,
    };

    for (const rule of RULES) {
      if (rule.condition(input)) {
        const currentRank = ALERT_ORDER.indexOf(result.alertLevel);
        const newRank = ALERT_ORDER.indexOf(rule.output.alertLevel ?? "LOW");

        if (newRank >= currentRank) {
          result = { ...result, ...rule.output } as RuleEngineOutput;
        }

        // Always OR the boolean flags
        if (rule.output.triggerMentalHealth) result.triggerMentalHealth = true;
        if (rule.output.triggerSpecialist) result.triggerSpecialist = true;
        if (rule.output.nutritionTip)
          result.nutritionTip = rule.output.nutritionTip;
      }
    }

    return result;
  }
}
