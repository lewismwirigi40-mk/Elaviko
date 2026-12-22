import { OrderTracker } from "@/components/storefront/OrderTracker";

export default function TrackOrderPage({
  params,
}: {
  params: { slug: string; orderId: string };
}) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <OrderTracker storeSlug={params.slug} orderId={params.orderId} />
    </div>
  );
}