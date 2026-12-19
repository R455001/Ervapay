import { Suspense } from "react";
import AuthSplit from "@/components/auth/AuthSplit";
import { IconSend } from "@/components/icons";
import LoginForm from "./_components/LoginForm";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <AuthSplit
      icon={IconSend}
      chips={["Instant virtual cards", "1.5% flat cashback"]}
      heading="Business money, cards and ad spend — in one place."
      text="Hold your company's money, issue virtual cards for every campaign and see every dollar of ad spend in one dashboard."
    >
      {/* useSearchParams (?next=) needs a Suspense boundary under Cache Components */}
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthSplit>
  );
}
