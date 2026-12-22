"use client";

import { Table, THead, TBody, Tr, Th, Td } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { formatDateTime } from "@/lib/format";

export interface AuditRow {
  id: string;
  storeId: string;
  actorType: string;
  action: string;
  entityType: string | null;
  entityId: string | null;
  reason: string | null;
  createdAt: string;
  store?: { name: string; slug: string } | null;
}

export function AuditTable({ rows }: { rows: AuditRow[] }) {
  return (
    <Table>
      <THead>
        <Tr>
          <Th>Time</Th>
          <Th>Store</Th>
          <Th>Actor</Th>
          <Th>Action</Th>
          <Th>Entity</Th>
          <Th>Reason</Th>
        </Tr>
      </THead>
      <TBody>
        {rows.map((r) => (
          <Tr key={r.id}>
            <Td className="whitespace-nowrap text-xs text-[var(--fg-muted)]">
              {formatDateTime(r.createdAt)}
            </Td>
            <Td className="text-xs">{r.store?.name ?? r.storeId.slice(0, 8)}</Td>
            <Td>
              <Badge variant={r.actorType === "admin" ? "gold" : "neutral"}>
                {r.actorType}
              </Badge>
            </Td>
            <Td className="font-mono text-xs">{r.action}</Td>
            <Td className="text-xs text-[var(--fg-muted)]">
              {r.entityType ?? "—"} {r.entityId ? `· ${r.entityId.slice(0, 8)}` : ""}
            </Td>
            <Td className="text-xs text-[var(--fg-muted)]">{r.reason ?? "—"}</Td>
          </Tr>
        ))}
        {rows.length === 0 && (
          <Tr>
            <Td colSpan={6} className="py-8 text-center text-xs text-[var(--fg-muted)]">
              No audit entries.
            </Td>
          </Tr>
        )}
      </TBody>
    </Table>
  );
}