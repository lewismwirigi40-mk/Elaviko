import { serviceDb } from "@elaviko/db";
import { AppError } from "../../plugins/error.js";

export interface SurveyOption {
  value: string;
  label: string;
  businessType?: "salon" | "hotel" | "cosmetics" | "retail";
}

export interface SurveyQuestion {
  id: string;
  prompt: string;
  type: "single_choice" | "multi_choice" | "text";
  options: SurveyOption[];
  required: boolean;
}

export interface SurveyPublic {
  id: string;
  version: number;
  title: string;
  questions: SurveyQuestion[];
}

export async function getActiveSurvey(): Promise<SurveyPublic> {
  const survey = await serviceDb.surveyVersion.findFirst({
    where: { isActive: true },
    orderBy: { version: "desc" },
  });
  if (!survey) {
    throw new AppError(404, "SURVEY_NOT_FOUND", "No active onboarding survey found");
  }
  return {
    id: survey.id,
    version: survey.version,
    title: survey.title,
    questions: survey.questions as unknown as SurveyQuestion[],
  };
}

export async function applySurveyToStore(
  storeId: string,
  surveyId: string,
  answers: Record<string, unknown>,
): Promise<{ businessType: string; answers: Record<string, unknown> }> {
  const survey = await serviceDb.surveyVersion.findUnique({
    where: { id: surveyId },
  });
  if (!survey) {
    throw new AppError(404, "SURVEY_NOT_FOUND", "Survey version not found");
  }

  const questions = survey.questions as unknown as SurveyQuestion[];
  const typeQ = questions.find((q) => q.id === "business_type" || q.prompt.toLowerCase().includes("type of business"));
  let businessType = "retail";

  if (typeQ) {
    const raw = answers[typeQ.id];
    const selected = typeof raw === "string" ? raw : Array.isArray(raw) ? String(raw[0] ?? "") : "";
    const opt = typeQ.options.find((o) => o.value === selected);
    if (opt?.businessType) businessType = opt.businessType;
    else if (["salon", "hotel", "cosmetics", "retail"].includes(selected)) businessType = selected;
  }

  await serviceDb.store.update({
    where: { id: storeId },
    data: {
      onboardingSurveyId: surveyId,
      onboardingAnswers: answers as object,
      businessType: businessType as "salon" | "hotel" | "cosmetics" | "retail",
      locationText:
        typeof answers.location === "string" ? answers.location.trim() : undefined,
      billingPhone:
        typeof answers.billing_phone === "string" ? answers.billing_phone.trim() : undefined,
    },
  });

  await serviceDb.storeSetting.upsert({
    where: { storeId_key: { storeId, key: "onboarding" } },
    update: {
      value: {
        surveyId,
        surveyVersion: survey.version,
        completedAt: new Date().toISOString(),
      },
    },
    create: {
      storeId,
      key: "onboarding",
      value: {
        surveyId,
        surveyVersion: survey.version,
        completedAt: new Date().toISOString(),
      },
    },
  });

  return { businessType, answers };
}