import AuthSplit from "@/components/auth/AuthSplit";
import { IconLock } from "@/components/icons";
import ForgotPasswordForm from "../login/_components/ForgotPasswordForm";

export const metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  return (
    <AuthSplit
      icon={IconLock}
      chips={["Secure reset link", "Expires in 30 minutes"]}
      heading="Locked out? Let's get you back in."
      text="We'll email you a link to set a new password."
    >
      <ForgotPasswordForm />
    </AuthSplit>
  );
}
