"use client";

export function ImpersonateBanner({
  storeName,
  expiresAt,
  onExit,
}: {
  storeName: string;
  expiresAt: string;
  onExit: () => void;
}) {
  return (
    <div className="sticky top-0 z-50 flex items-center justify-between gap-3 border-b border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">
      <span>
        Impersonating <strong>{storeName}</strong> (audited) · expires{" "}
        {new Date(expiresAt).toLocaleTimeString("en-KE", { timeZone: "Africa/Nairobi" })}
      </span>
      <button
        type="button"
        onClick={onExit}
        className="rounded-lg border border-amber-400 px-3 py-1 text-xs font-bold hover:bg-amber-100 dark:hover:bg-amber-900"
      >
        Exit impersonation
      </button>
    </div>
  );
}