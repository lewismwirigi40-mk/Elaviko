import { serviceDb } from "@elaviko/db";
import { adminSurveySchema } from "@elaviko/shared";
import { AppError } from "../../plugins/error.js";

export async function listSurveyVersions() {
  return serviceDb.surveyVersion.findMany({
    orderBy: { version: "desc" },
  });
}

export async function createSurveyVersion(input: unknown, actorId: string) {
  const body = adminSurveySchema.parse(input);
  const existing = await serviceDb.surveyVersion.findUnique({
    where: { version: body.version },
  });
  if (existing) {
    throw new AppError(409, "SURVEY_VERSION_EXISTS", "This survey version already exists");
  }

  const survey = await serviceDb.surveyVersion.create({
    data: {
      version: body.version,
      title: body.title,
      questions: body.questions as object,
      isActive: body.isActive,
    },
  });

  const company = await serviceDb.store.findFirst({
    where: { isCompanyStore: true },
    select: { id: true },
  });

  if (company) {
    await serviceDb.auditLog.create({
      data: {
        storeId: company.id,
        actorId,
        actorType: "admin",
        action: "admin.survey.create",
        entityType: "SurveyVersion",
        entityId: survey.id,
        after: { version: survey.version, title: survey.title },
      },
    });
  }

  return survey;
}
