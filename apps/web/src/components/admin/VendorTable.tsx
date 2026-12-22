"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import {
  Table,
  THead,
  TBody,
  Tr,
  Th,
  Td,
} from "@/components/ui/Table";
import { formatDateTime } from "@/lib/format";

export interface VendorRow {
  id: string;
  slug: string;
  name: string;
  businessType: string;
  tierSlug: string;
  lockedAt: string | null;
  graceEndsAt: string;
  createdAt: string;
  users?: Array<{ id: string; email: string; name: string }>;
  _count?: { products: number; orders: number };
}

export function VendorTable({ vendors }: { vendors: VendorRow[] }) {
  return (
    <Table>
      <THead>
        <Tr>
          <Th>Store</Th>
          <Th>Owner</Th>
          <Th>Tier</Th>
          <Th>Status</Th>
          <Th>Products</Th>
          <Th>Orders</Th>
          <Th>Created</Th>
        </Tr>
      </THead>
      <TBody>
        {vendors.map((v) => (
          <Tr key={v.id}>
            <Td>
              <Link
                href={`/admin/vendors/${v.id}`}
                className="font-semibold text-[var(--primary)] hover:underline"
              >
                {v.name}
              </Link>
              <div className="text-xs text-[var(--fg-muted)]">/s/{v.slug}</div>
            </Td>
            <Td>
              <div className="text-xs text-[var(--fg-muted)]">
                {v.users?.[0]?.email ?? "—"}
              </div>
            </Td>
            <Td>
              <Badge variant={v.tierSlug === "premium" || v.tierSlug === "lifetime" ? "gold" : "primary"}>
                {v.tierSlug}
              </Badge>
            </Td>
            <Td>
              {v.lockedAt ? (
                <Badge variant="danger">Locked</Badge>
              ) : new Date(v.graceEndsAt) < new Date() ? (
                <Badge variant="warning">Grace expired</Badge>
              ) : (
                <Badge variant="success">Active</Badge>
              )}
            </Td>
            <Td className="text-xs">{v._count?.products ?? 0}</Td>
            <Td className="text-xs">{v._count?.orders ?? 0}</Td>
            <Td className="text-xs text-[var(--fg-muted)]">{formatDateTime(v.createdAt)}</Td>
          </Tr>
        ))}
        {vendors.length === 0 && (
          <Tr>
            <Td colSpan={7} className="py-8 text-center text-xs text-[var(--fg-muted)]">
              No vendors yet.
            </Td>
          </Tr>
        )}
      </TBody>
    </Table>
  );
}