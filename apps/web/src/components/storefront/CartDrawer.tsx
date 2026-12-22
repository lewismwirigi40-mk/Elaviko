"use client";

import { Drawer } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";
import { formatKes } from "@/lib/format";

export interface CartItem {
  productId: string;
  variantId?: string | null;
  name: string;
  variantName?: string | null;
  unitPriceKes: number;
  quantity: number;
}

export function CartDrawer({
  open,
  onClose,
  items,
  onUpdateQuantity,
  onCheckout,
}: {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (productId: string, variantId: string | null, quantity: number) => void;
  onCheckout: () => void;
}) {
  const total = items.reduce((sum, i) => sum + i.unitPriceKes * i.quantity, 0);

  return (
    <Drawer open={open} onClose={onClose} title="Your cart">
      {items.length === 0 ? (
        <p className="py-10 text-center text-sm text-[var(--fg-muted)]">
          Your cart is empty.
        </p>
      ) : (
        <div className="flex h-full flex-col justify-between">
          <ul className="space-y-3">
            {items.map((item) => (
              <li
                key={`${item.productId}-${item.variantId ?? "base"}`}
                className="rounded-xl border border-[var(--border)] p-3"
              >
                <div className="flex justify-between">
                  <span className="text-sm font-semibold text-[var(--fg)]">
                    {item.name}
                    {item.variantName ? ` (${item.variantName})` : ""}
                  </span>
                  <span className="text-sm font-semibold text-[var(--primary)]">
                    {formatKes(item.unitPriceKes * item.quantity)}
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateQuantity(
                        item.productId,
                        item.variantId ?? null,
                        Math.max(1, item.quantity - 1),
                      )
                    }
                    className="h-8 w-8 rounded-lg border border-[var(--border)] text-sm font-bold"
                  >
                    −
                  </button>
                  <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateQuantity(
                        item.productId,
                        item.variantId ?? null,
                        item.quantity + 1,
                      )
                    }
                    className="h-8 w-8 rounded-lg border border-[var(--border)] text-sm font-bold"
                  >
                    +
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-6 border-t border-[var(--border)] pt-4">
            <div className="mb-3 flex justify-between text-base font-bold text-[var(--fg)]">
              <span>Total</span>
              <span>{formatKes(total)}</span>
            </div>
            <Button className="w-full" onClick={onCheckout}>
              Proceed to checkout
            </Button>
          </div>
        </div>
      )}
    </Drawer>
  );
}