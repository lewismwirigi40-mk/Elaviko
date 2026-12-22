import { PhoneFrame } from "@/components/auth/PhoneFrame";
import { ForgotForm } from "@/components/auth/ForgotForm";

export const metadata = {
  title: "Forgot password",
};

export default function ForgotPage() {
  return (
    <PhoneFrame
      title="Forgot password"
      subtitle="We will email you a secure reset link"
      footer="Powered by Meridian smartOS"
    >
      <ForgotForm />
    </PhoneFrame>
  );
}