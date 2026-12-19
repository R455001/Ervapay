import { Suspense } from "react";
import AuthSplit from "@/components/auth/AuthSplit";
import { IconLock } from "@/components/icons";
import ResetPasswordForm from "../login/_components/ResetPasswordForm";

export const metadata = { title: "Set a new password" };

export default function ResetPasswordPage() {
  return (
    <AuthSplit
      icon={IconLock}
      chips={["Link works once", "Signs out other devices"]}
      heading="Choose a new password."
      text="After you save it, every other device signed in to your account is signed out."
    >
      {/* useSearchParams (?token=) needs a Suspense boundary under Cache Components */}
      <Suspense>
        <ResetPasswordForm />
      </Suspense>
    </AuthSplit>
  );
}
