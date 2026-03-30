import { env } from "../config/env";
import { AppError } from "../utils/errors";

export type CryPattern = "HUNGRY" | "PAIN" | "TIRED" | "UNKNOWN";

interface HuggingFacePrediction {
  label: string;
  score: number;
}

interface CryInferenceResult {
  detectedPattern: CryPattern;
  confidence: number;
  notes: string;
}

const normalizeLabel = (label: string): string =>
  label.trim().toLowerCase().replace(/[_-]+/g, " ");

const mapLabelToPattern = (label: string): CryPattern => {
  const normalized = normalizeLabel(label);

  if (normalized.includes("hungry") || normalized.includes("hunger")) {
    return "HUNGRY";
  }

  if (
    normalized.includes("pain") ||
    normalized.includes("belly") ||
    normalized.includes("colic") ||
    normalized.includes("discomfort")
  ) {
    return "PAIN";
  }

  if (
    normalized.includes("tired") ||
    normalized.includes("sleep") ||
    normalized.includes("sleepy")
  ) {
    return "TIRED";
  }

  return "UNKNOWN";
};

export class CryInferenceService {
  async analyzeAudio(file: Express.Multer.File): Promise<CryInferenceResult> {
    if (!env.HF_TOKEN || !env.CRY_ANALYSIS_MODEL_ID) {
      throw new AppError(
        "Automatic cry analysis is not configured. Add HF_TOKEN and CRY_ANALYSIS_MODEL_ID.",
        503,
      );
    }

    const response = await fetch(
      `https://router.huggingface.co/hf-inference/models/${env.CRY_ANALYSIS_MODEL_ID}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.HF_TOKEN}`,
          "Content-Type": file.mimetype || "application/octet-stream",
        },
        body: file.buffer,
        signal: AbortSignal.timeout(env.CRY_ANALYSIS_TIMEOUT_MS),
      },
    ).catch((error: unknown) => {
      if (error instanceof Error && error.name === "TimeoutError") {
        throw new AppError(
          "Cry analysis timed out. Please try a shorter or clearer audio clip.",
          504,
        );
      }

      throw error;
    });

    if (!response.ok) {
      const details = await response.text().catch(() => "");
      const statusMessage =
        response.status === 401 || response.status === 403
          ? "Cry analysis authentication failed. Check HF_TOKEN and model access."
          : response.status === 410
            ? "This cry analysis model is not served by Hugging Face's current serverless provider."
          : response.status === 503
            ? "Cry analysis model is warming up or unavailable. Please try again."
            : "Cry analysis request failed.";
      throw new AppError(
        details ? `${statusMessage} ${details}` : statusMessage,
        response.status >= 400 && response.status < 600 ? response.status : 502,
      );
    }

    const payload = (await response.json()) as
      | HuggingFacePrediction[]
      | { error?: string };

    if (!Array.isArray(payload) || payload.length === 0) {
      const errorMessage =
        !Array.isArray(payload) && payload.error
          ? payload.error
          : "No predictions returned by cry analysis model.";
      throw new AppError(errorMessage, 502);
    }

    const [topPrediction] = payload.sort((a, b) => b.score - a.score);
    const detectedPattern = mapLabelToPattern(topPrediction.label);

    return {
      detectedPattern,
      confidence: topPrediction.score,
      notes: `Model ${env.CRY_ANALYSIS_MODEL_ID} predicted "${topPrediction.label}"`,
    };
  }
}
