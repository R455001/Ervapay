import { Suspense } from "react";
import AuthSplit from "@/components/auth/AuthSplit";
import { IconShieldCheck } from "@/components/icons";
import TwoFactorChallenge from "../_components/TwoFactorChallenge";

export const metadata = { title: "Two-factor check" };

export default function TwoFactorChallengePage() {
  return (
    <AuthSplit
      icon={IconShieldCheck}
      chips={["Authenticator app", "Recovery code"]}
      heading="One more step to keep your money safe."
      text="Your account has two-factor authentication on. Enter the code from your authenticator app to finish signing in."
    >
      {/* useSearchParams (?next=) needs a Suspense boundary under Cache Components */}
      <Suspense>
        <TwoFactorChallenge />
      </Suspense>
    </AuthSplit>
  );
}
