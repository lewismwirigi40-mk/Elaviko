import { PhoneFrame } from "@/components/auth/PhoneFrame";
import { ResetForm } from "@/components/auth/ResetForm";

export const metadata = {
  title: "Reset password",
};

export default function ResetPage({ params }: { params: { token: string } }) {
  return (
    <PhoneFrame
      title="Set a new password"
      subtitle="Choose a strong password for your store"
      footer="Powered by Meridian smartOS"
    >
      <ResetForm token={params.token} />
    </PhoneFrame>
  );
}