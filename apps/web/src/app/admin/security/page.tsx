"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { formatDateTime } from "@/lib/format";

interface SecurityConfig {
  adminEmail: string;
  totpEnabled: boolean;
  maxLoginAttempts: number;
  lockoutMinutes: number;
}

interface SecurityEvent {
  id: string;
  action: string;
  actorType: string;
  reason: string | null;
  createdAt: string;
}

export default function AdminSecurityPage() {
  const [config, setConfig] = useState<SecurityConfig | null>(null);
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [totpSetup, setTotpSetup] = useState<{ secret: string; uri: string } | null>(null);

  const load = () => {
    void api
      .get<{ ok: boolean; config: SecurityConfig; events: SecurityEvent[] }>(
        "/api/admin/security",
      )
      .then((res) => {
        setConfig(res.config);
        setEvents(res.events);
      });
  };

  useEffect(() => {
    load();
  }, []);

  const setupTotp = async () => {
    const res = await api.post<{ ok: boolean; secret: string; uri: string }>(
      "/api/admin/security/totp/setup",
    );
    setTotpSetup({ secret: res.secret, uri: res.uri });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--fg)]">Security &amp; TOTP</h1>
        <p className="text-sm text-[var(--fg-muted)]">
          Admin authentication uses email, password, and Google Authenticator TOTP.
        </p>
      </div>

      {config && (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-[var(--fg)]">{config.adminEmail}</p>
              <p className="mt-1 text-xs text-[var(--fg-muted)]">
                Max login attempts: {config.maxLoginAttempts} · Lockout: {config.lockoutMinutes} min
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={config.totpEnabled ? "success" : "warning"}>
                TOTP {config.totpEnabled ? "Enabled" : "Disabled"}
              </Badge>
              <Button size="sm" variant="secondary" onClick={() => void setupTotp()}>
                Setup / rotate TOTP
              </Button>
            </div>
          </div>
          {totpSetup && (
            <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 text-xs">
              <p className="font-semibold text-[var(--fg)]">Scan with Google Authenticator:</p>
              <p className="mt-1 break-all font-mono text-[var(--primary)]">{totpSetup.uri}</p>
              <p className="mt-1 text-[var(--fg-muted)]">
                Manual secret: <span className="font-mono">{totpSetup.secret}</span>
              </p>
            </div>
          )}
        </Card>
      )}

      <Card>
        <h2 className="text-base font-bold text-[var(--fg)]">Recent security events</h2>
        <ul className="mt-3 space-y-2 text-xs">
          {events.map((e) => (
            <li key={e.id} className="flex justify-between text-[var(--fg-muted)]">
              <span>
                <span className="font-mono text-[var(--fg)]">{e.action}</span> · {e.actorType}
                {e.reason ? ` · ${e.reason}` : ""}
              </span>
              <span>{formatDateTime(e.createdAt)}</span>
            </li>
          ))}
          {events.length === 0 && <li className="text-[var(--fg-muted)]">No security events.</li>}
        </ul>
      </Card>
    </div>
  );
}