import type { FastifyInstance } from "fastify";
import { getAuthFromRequest } from "../auth/session.js";
import { saveUploadedImage } from "./images.js";
import { AppError } from "../../plugins/error.js";

export default async function productUploadRoutes(app: FastifyInstance) {
  app.post("/api/uploads/image", async (req, reply) => {
    const ctx = await getAuthFromRequest(req);

    const contentType = req.headers["content-type"] ?? "";
    if (!contentType.includes("multipart/form-data") && !contentType.includes("application/json")) {
      throw new AppError(
        400,
        "UNSUPPORTED_UPLOAD",
        "Send multipart/form-data (file) or JSON with { url }",
      );
    }

    if (contentType.includes("application/json")) {
      const body = req.body as { url?: string };
      if (!body.url || !/^https?:\/\//.test(body.url)) {
        throw new AppError(400, "INVALID_URL", "Provide a valid image URL");
      }
      return reply.status(201).send({ ok: true, url: body.url });
    }

    const file = await req.file();
    if (!file) {
      throw new AppError(400, "NO_FILE", "No file was uploaded");
    }

    const buffer = await file.toBuffer();
    const saved = await saveUploadedImage({
      storeId: ctx.storeId,
      fileName: file.filename,
      mimeType: file.mimetype,
      buffer,
    });

    return reply.status(201).send({
      ok: true,
      url: saved.url,
      fileName: saved.fileName,
      size: saved.size,
    });
  });
}