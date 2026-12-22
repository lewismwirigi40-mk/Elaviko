"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { StaffList, type StaffRow } from "@/components/vendor/StaffList";

export default function VendorStaffPage() {
  const [staff, setStaff] = useState<StaffRow[]>([]);

  const load = () => {
    void api
      .get<{ ok: boolean; staff: StaffRow[] }>("/api/staff")
      .then((res) => setStaff(res.staff));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--fg)]">Staff</h1>
        <p className="text-sm text-[var(--fg-muted)]">
          Add managers and cashiers. Every money action is logged with actor and time.
        </p>
      </div>
      <StaffList staff={staff} onRefresh={load} />
    </div>
  );
}