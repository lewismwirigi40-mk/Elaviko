import type { FastifyInstance } from "fastify";
import { forgotPasswordSchema, resetPasswordSchema } from "@elaviko/shared";
import { requestPasswordReset, completePasswordReset } from "./service.js";

export default async function passwordResetRoutes(app: FastifyInstance) {
  app.post("/api/password-reset/request", async (req, reply) => {
    const body = forgotPasswordSchema.parse(req.body);
    await requestPasswordReset(body.email);
    return reply.send({
      ok: true,
      message: "If that email is registered, a reset link is on its way.",
    });
  });

  app.post("/api/password-reset/complete", async (req, reply) => {
    const body = resetPasswordSchema.parse(req.body);
    await completePasswordReset(body.token, body.password);
    return reply.send({
      ok: true,
      message: "Password updated. You can log in with your new password.",
    });
  });
}