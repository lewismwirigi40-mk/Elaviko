"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { api, ApiClientError } from "@/lib/api";
import { formatKes } from "@/lib/format";
import { LiveSummary } from "./LiveSummary";

export interface BookingService {
  id: string;
  name: string;
  priceKes: number;
  durationMinutes: number | null;
}

export function BookingWizard({
  storeSlug,
  services,
}: {
  storeSlug: string;
  services: BookingService[];
}) {
  const [step, setStep] = useState(1);
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("10:00");
  const [duration, setDuration] = useState(services[0]?.durationMinutes ?? 60);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const service = services.find((s) => s.id === serviceId);

  const submit = async () => {
    setError(null);
    if (!service || !date) {
      setError("Choose a service and a date.");
      return;
    }
    const startsAt = `${date}T${time}:00Z`;
    setBusy(true);
    try {
      await api.post(`/api/storefront/${storeSlug}/bookings`, {
        serviceProductId: service.id,
        startsAt,
        durationMinutes: Number(duration),
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        depositKes: 0,
      });
      setSuccess(true);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not submit booking");
    } finally {
      setBusy(false);
    }
  };

  if (success) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-[var(--border)] bg-[var(--bg-elevated)] p-8 text-center shadow-soft">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--primary)]/10 text-xl font-extrabold text-[var(--primary)]">
          ✓
        </div>
        <h2 className="mt-4 text-xl font-bold text-[var(--fg)]">Booking requested</h2>
        <p className="mt-2 text-sm text-[var(--fg-muted)]">
          {service?.name} on {date} at {time}. The business will confirm shortly.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
          <div className="mb-4 flex items-center gap-2">
            {[1, 2, 3].map((n) => (
              <span
                key={n}
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                  step >= n
                    ? "bg-[var(--primary)] text-[var(--primary-fg)]"
                    : "bg-[var(--bg-subtle)] text-[var(--fg-subtle)]"
                }`}
              >
                {n}
              </span>
            ))}
            <span className="ml-2 text-sm font-semibold text-[var(--fg)]">
              {step === 1 && "Choose service"}
              {step === 2 && "Choose date & time"}
              {step === 3 && "Your details"}
            </span>
          </div>

          {step === 1 && (
            <div className="space-y-3">
              {services.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setServiceId(s.id);
                    setDuration(s.durationMinutes ?? 60);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl border p-4 text-left transition ${
                    serviceId === s.id
                      ? "border-[var(--primary)] bg-[var(--primary)]/10"
                      : "border-[var(--border)]"
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--fg)]">{s.name}</p>
                    <p className="text-xs text-[var(--fg-muted)]">
                      {s.durationMinutes ?? 60} min
                    </p>
                  </div>
                  <span className="text-sm font-bold text-[var(--primary)]">
                    {formatKes(s.priceKes)}
                  </span>
                </button>
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
              <Select
                label="Time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                options={["08:00", "09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"].map(
                  (t) => ({ value: t, label: t }),
                )}
              />
              <Input
                label="Duration (minutes)"
                type="number"
                min={10}
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
              />
            </div>
          )}

          {step === 3 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Your name"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
              <Input
                label="Your phone"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="0712345678"
              />
            </div>
          )}

          {error && <p className="mt-3 text-xs font-medium text-[var(--danger)]">{error}</p>}

          <div className="mt-5 flex justify-between">
            <Button
              type="button"
              variant="secondary"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
            >
              Back
            </Button>
            {step < 3 ? (
              <Button type="button" onClick={() => setStep((s) => s + 1)}>
                Next
              </Button>
            ) : (
              <Button type="button" loading={busy} onClick={() => void submit()}>
                Confirm booking
              </Button>
            )}
          </div>
        </div>
      </div>

      <LiveSummary
        title="Booking summary"
        rows={[
          { label: "Service", value: service?.name ?? "—" },
          { label: "Date", value: date || "—" },
          { label: "Time", value: time },
          { label: "Duration", value: `${duration} min` },
          { label: "Price", value: service ? formatKes(service.priceKes) : "—" },
        ]}
      />
    </div>
  );
}