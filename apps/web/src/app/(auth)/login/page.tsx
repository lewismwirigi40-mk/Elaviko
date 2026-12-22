import { PhoneFrame } from "@/components/auth/PhoneFrame";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata = {
  title: "Log in",
};

export default function LoginPage() {
  return (
    <PhoneFrame
      title="Welcome back"
      subtitle="Log in to manage your store"
      footer="Powered by Meridian smartOS"
    >
      <LoginForm />
    </PhoneFrame>
  );
}