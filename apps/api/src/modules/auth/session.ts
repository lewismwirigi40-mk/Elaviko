import type { FastifyRequest } from "fastify";
import { withStoreContext, serviceDb } from "@elaviko/db";
import { SESSION_COOKIE, ADMIN_COOKIE } from "../../lib/cookies.js";
import { generateOpaqueToken, sha256Hex } from "../../lib/ids.js";
import { config } from "../../config.js";
import { AppError } from "../../plugins/error.js";

export interface AuthContext {
  sessionId: string;
  tokenHash: string;
  storeId: string;
  vendorUserId: string;
  role: string;
  email: string;
  name: string;
  isAdmin: boolean;
}

export async function createSession(params: {
  storeId: string;
  vendorUserId?: string | null;
  customerId?: string | null;
  isAdmin?: boolean;
  ip?: string;
  userAgent?: string;
}): Promise<{ token: string; sessionId: string }> {
  const token = generateOpaqueToken(32);
  const tokenHash = sha256Hex(token);
  const expiresAt = new Date(
    Date.now() + config.SESSION_TTL_DAYS * 24 * 60 * 60 * 1000,
  );

  const session = await serviceDb.session.create({
    data: {
      tokenHash,
      storeId: params.storeId,
      vendorUserId: params.vendorUserId ?? null,
      customerId: params.customerId ?? null,
      isAdmin: params.isAdmin ?? false,
      expiresAt,
      ip: params.ip,
      userAgent: params.userAgent,
    },
  });

  return { token, sessionId: session.id };
}

export async function getAuthFromRequest(
  req: FastifyRequest,
  opts: { adminOnly?: boolean } = {},
): Promise<AuthContext> {
  const cookieName = opts.adminOnly ? ADMIN_COOKIE : SESSION_COOKIE;
  const raw = req.cookies[cookieName];
  if (!raw) throw new AppError(401, "UNAUTHENTICATED", "Please log in");

  const tokenHash = sha256Hex(raw);
  const session = await serviceDb.session.findUnique({
    where: { tokenHash },
    include: { vendorUser: true, store: true },
  });

  if (!session || session.revokedAt || session.expiresAt < new Date()) {
    throw new AppError(401, "SESSION_EXPIRED", "Session expired. Please log in again.");
  }

  if (opts.adminOnly && !session.isAdmin) {
    throw new AppError(403, "FORBIDDEN", "Admin access required");
  }

  if (!session.vendorUserId || !session.vendorUser) {
    throw new AppError(401, "UNAUTHENTICATED", "Vendor session required");
  }

  return {
    sessionId: session.id,
    tokenHash,
    storeId: session.storeId,
    vendorUserId: session.vendorUserId,
    role: session.vendorUser.role,
    email: session.vendorUser.email,
    name: session.vendorUser.name,
    isAdmin: session.isAdmin,
  };
}

export async function revokeSessionByToken(rawToken: string): Promise<void> {
  const tokenHash = sha256Hex(rawToken);
  await serviceDb.session.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function withAuthStoreContext<T>(
  req: FastifyRequest,
  fn: (
    ctx: AuthContext,
    tx: Parameters<Parameters<typeof withStoreContext>[1]>[0],
  ) => Promise<T>,
): Promise<T> {
  const ctx = await getAuthFromRequest(req);
  return withStoreContext(ctx.storeId, (tx) => fn(ctx, tx));
}