"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { BranchList, type BranchRow } from "@/components/vendor/BranchList";

export default function VendorBranchesPage() {
  const [branches, setBranches] = useState<BranchRow[]>([]);

  const load = () => {
    void api
      .get<{ ok: boolean; branches: BranchRow[] }>("/api/branches")
      .then((res) => setBranches(res.branches));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--fg)]">Branches</h1>
        <p className="text-sm text-[var(--fg-muted)]">
          Manage physical locations. Extra branches beyond your plan can be purchased as an add-on.
        </p>
      </div>
      <BranchList branches={branches} onRefresh={load} />
    </div>
  );
}