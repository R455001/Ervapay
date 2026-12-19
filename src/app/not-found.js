import { AuthCard, AuthCentered } from "@/components/auth/AuthSplit";
import Button from "@/components/ui/Button/Button";
import styles from "./not-found.module.css";

export const metadata = { title: "Page not found" };

/** Any URL that doesn't exist. */
export default function NotFound() {
  return (
    <AuthCentered>
      <AuthCard title="Page not found" subtitle="The link may be old, or the page was moved." width="md">
        <p className={styles.code} aria-hidden>
          404
        </p>
        <div className={styles.actions}>
          <Button href="/dashboard">Go to Home</Button>
          <Button href="/support" variant="secondary">
            Contact support
          </Button>
        </div>
      </AuthCard>
    </AuthCentered>
  );
}
