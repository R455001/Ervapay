import { AuthCard, AuthCentered } from "@/components/auth/AuthSplit";
import Button from "@/components/ui/Button/Button";
import { IconClock } from "@/components/icons";
import forms from "../auth-forms.module.css";

export const metadata = { title: "Session ended" };

/** The session cookie was there but the session is over (expired, signed out elsewhere, password reset). */
export default function SessionExpiredPage() {
  return (
    <AuthCentered>
      <AuthCard
        icon={IconClock}
        title="Your session ended"
        subtitle="For your security we sign you out after a while, or when your password changes. Sign in again to pick up where you left off."
      >
        <Button href="/login" size="lg" className={forms.submit}>
          Sign in again
        </Button>
      </AuthCard>
    </AuthCentered>
  );
}
