import { Suspense } from "react";
import AuthSplit from "@/components/auth/AuthSplit";
import { IconShieldCheck } from "@/components/icons";
import VerifyEmailForm from "../_components/VerifyEmailForm";

export const metadata = { title: "Verify your email" };

export default function VerifyEmailPage() {
  return (
    <AuthSplit
      icon={IconShieldCheck}
      chips={["One-time code", "Expires in 10 minutes"]}
      heading="Confirm it's really you."
      text="We sent a 6-digit code to your work email. Enter it to finish creating your account."
    >
      {/* useSearchParams (the email) needs a Suspense boundary under Cache Components */}
      <Suspense>
        <VerifyEmailForm />
      </Suspense>
    </AuthSplit>
  );
}
