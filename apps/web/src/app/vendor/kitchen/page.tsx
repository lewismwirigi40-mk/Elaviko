"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import {
  KitchenBoard,
  type KitchenBoardData,
} from "@/components/vendor/KitchenBoard";

export default function VendorKitchenPage() {
  const [board, setBoard] = useState<KitchenBoardData | null>(null);

  const load = () => {
    void api
      .get<{ ok: boolean; board: KitchenBoardData }>("/api/kitchen/board")
      .then((res) => setBoard(res.board));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--fg)]">Kitchen Board</h1>
        <p className="text-sm text-[var(--fg-muted)]">
          Live prep stages: queued → cooking → ready → served.
        </p>
      </div>
      {!board ? (
        <p className="text-sm text-[var(--fg-muted)]">Loading kitchen board...</p>
      ) : (
        <KitchenBoard board={board} onRefresh={load} />
      )}
    </div>
  );
}