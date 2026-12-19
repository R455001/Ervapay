import { AuthCard, AuthCentered } from "@/components/auth/AuthSplit";
import SignOutAction from "@/components/auth/SignOutAction";
import Button from "@/components/ui/Button/Button";
import { IconLock } from "@/components/icons";
import forms from "../auth-forms.module.css";
import styles from "./no-access.module.css";

export const metadata = { title: "No access" };

/** Signed in, but the role doesn't include this page — or the account has no business yet. */
export default function NoAccessPage() {
  return (
    <AuthCentered>
      <AuthCard
        icon={IconLock}
        title="You don't have access to this page"
        subtitle="Your role doesn't include it. Ask an admin on your team to change your access if you need it."
      >
        <div className={styles.actions}>
          <Button href="/" size="lg" className={forms.submit}>
            Go to home
          </Button>
          <SignOutAction variant="ghost" size="lg" className={forms.submit} />
        </div>
      </AuthCard>
    </AuthCentered>
  );
}
