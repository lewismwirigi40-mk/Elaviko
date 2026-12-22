import fp from "fastify-plugin";
import websocket from "@fastify/websocket";
import type { FastifyInstance, FastifyRequest } from "fastify";
import type { WebSocket } from "ws";
import { logger } from "../logger.js";

const connections = new Map<string, Set<WebSocket>>();

export function pushToStore(storeId: string, event: unknown): void {
  const set = connections.get(storeId);
  if (!set) return;
  const raw = JSON.stringify(event);
  for (const sock of set) {
    if (sock.readyState === 1) {
      sock.send(raw);
    }
  }
}

export default fp(async function wsPlugin(app: FastifyInstance) {
  await app.register(websocket);

  app.get("/ws", { websocket: true }, (socket, req: FastifyRequest) => {
    const query = req.query as { storeId?: string };
    const storeId = query.storeId ?? "global";

    if (!connections.has(storeId)) connections.set(storeId, new Set());
    connections.get(storeId)!.add(socket);

    logger.info({ storeId }, "WS connected");

    socket.send(
      JSON.stringify({
        type: "hello",
        payload: { storeId },
        at: new Date().toISOString(),
      }),
    );

    socket.on("message", (raw: Buffer) => {
      try {
        const msg = JSON.parse(raw.toString()) as { type?: string };
        if (msg.type === "ping") {
          socket.send(
            JSON.stringify({ type: "pong", at: new Date().toISOString() }),
          );
        }
      } catch {
        // ignore invalid
      }
    });

    socket.on("close", () => {
      connections.get(storeId)?.delete(socket);
      if (connections.get(storeId)?.size === 0) connections.delete(storeId);
      logger.info({ storeId }, "WS disconnected");
    });
  });
});