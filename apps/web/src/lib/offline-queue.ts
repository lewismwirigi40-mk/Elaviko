export interface QueuedMutation {
  id: string;
  url: string;
  method: string;
  body: unknown;
  createdAt: number;
  conflict?: string;
}

const STORAGE_KEY = "elaviko_offline_queue";

export function getOfflineQueue(): QueuedMutation[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as QueuedMutation[];
  } catch {
    return [];
  }
}

function saveQueue(items: QueuedMutation[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function enqueueMutation(input: {
  url: string;
  method: string;
  body: unknown;
}): QueuedMutation {
  const item: QueuedMutation = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    url: input.url,
    method: input.method,
    body: input.body,
    createdAt: Date.now(),
  };
  const current = getOfflineQueue();
  saveQueue([...current, item]);
  return item;
}

export function removeQueuedMutation(id: string): void {
  saveQueue(getOfflineQueue().filter((i) => i.id !== id));
}

export function clearOfflineQueue(): void {
  saveQueue([]);
}

export async function flushOfflineQueue(
  executor: (item: QueuedMutation) => Promise<{ ok: boolean; conflict?: string }>,
): Promise<{ flushed: number; conflicts: number }> {
  const items = getOfflineQueue();
  let flushed = 0;
  let conflicts = 0;

  for (const item of items) {
    try {
      const res = await executor(item);
      if (res.ok) {
        removeQueuedMutation(item.id);
        flushed++;
      } else if (res.conflict) {
        item.conflict = res.conflict;
        conflicts++;
      }
    } catch {
      // keep in queue for next reconnect
    }
  }

  return { flushed, conflicts };
}