import { PhoneFrame } from "@/components/auth/PhoneFrame";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata = {
  title: "Create your store",
};

export default function RegisterPage() {
  return (
    <PhoneFrame
      title="Create your store"
      subtitle="30 days of full Premium included"
      footer="Powered by Meridian smartOS"
    >
      <RegisterForm />
    </PhoneFrame>
  );
}