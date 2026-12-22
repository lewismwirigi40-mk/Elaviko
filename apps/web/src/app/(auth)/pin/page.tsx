import { PhoneFrame } from "@/components/auth/PhoneFrame";
import { PinUnlock } from "@/components/auth/PinUnlock";

export const metadata = {
  title: "Unlock with PIN",
};

export default function PinPage() {
  return (
    <PhoneFrame
      title="Unlock with PIN"
      subtitle="Trusted device quick unlock"
      footer="Powered by Meridian smartOS"
    >
      <PinUnlock />
    </PhoneFrame>
  );
}