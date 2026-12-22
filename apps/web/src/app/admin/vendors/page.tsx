"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { VendorTable, type VendorRow } from "@/components/admin/VendorTable";
import { Input } from "@/components/ui/Input";

export default function AdminVendorsPage() {
  const [vendors, setVendors] = useState<VendorRow[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const qs = new URLSearchParams({ pageSize: "100" });
    if (search.trim()) qs.set("search", search.trim());
    void api
      .get<{ ok: boolean; items: VendorRow[] }>(`/api/admin/vendors?${qs.toString()}`)
      .then((res) => setVendors(res.items));
  }, [search]);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-[var(--fg)]">Vendors</h1>
      <div className="max-w-sm">
        <Input
          placeholder="Search by store name or slug..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <VendorTable vendors={vendors} />
    </div>
  );
}