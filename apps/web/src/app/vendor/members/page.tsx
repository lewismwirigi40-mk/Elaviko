"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { MemberList, type MemberRow } from "@/components/vendor/MemberList";

export default function VendorMembersPage() {
  const [members, setMembers] = useState<MemberRow[]>([]);

  const load = () => {
    void api
      .get<{ ok: boolean; items: MemberRow[] }>("/api/members?pageSize=100")
      .then((res) => setMembers(res.items));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--fg)]">Members</h1>
        <p className="text-sm text-[var(--fg-muted)]">
          Record customer memberships by name and phone. Members receive your store discount.
        </p>
      </div>
      <MemberList members={members} onRefresh={load} />
    </div>
  );
}