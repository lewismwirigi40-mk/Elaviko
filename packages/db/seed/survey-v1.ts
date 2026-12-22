import { serviceDb } from "../src/service-role.js";

export async function seedSurveyV1(): Promise<void> {
  const existing = await serviceDb.surveyVersion.findUnique({
    where: { version: 1 },
  });
  if (existing) {
    console.log("[seed:survey] Survey v1 already exists");
    return;
  }

  await serviceDb.surveyVersion.create({
    data: {
      version: 1,
      title: "Tell us about your business",
      isActive: true,
      questions: [
        {
          id: "business_type",
          prompt: "What type of business do you run?",
          type: "single_choice",
          required: true,
          options: [
            { value: "salon", label: "Salon / Barber", businessType: "salon" },
            { value: "hotel", label: "Hotel / Restaurant / Catering", businessType: "hotel" },
            { value: "cosmetics", label: "Cosmetics / Beauty", businessType: "cosmetics" },
            { value: "retail", label: "Retail / Wholesale", businessType: "retail" },
          ],
        },
        {
          id: "business_name",
          prompt: "What is your business called?",
          type: "text",
          required: true,
          options: [],
        },
        {
          id: "location",
          prompt: "Where are you located? (Town / area)",
          type: "text",
          required: true,
          options: [],
        },
        {
          id: "billing_phone",
          prompt: "What M-Pesa number should we use for your subscription?",
          type: "text",
          required: true,
          options: [],
        },
      ],
    },
  });

  console.log("[seed:survey] Survey v1 created");
}