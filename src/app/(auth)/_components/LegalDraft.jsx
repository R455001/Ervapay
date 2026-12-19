import { AuthCard, AuthCentered } from "@/components/auth/AuthSplit";
import Button from "@/components/ui/Button/Button";
import styles from "../auth-forms.module.css";

/** Placeholder for legal pages until counsel provides the final text. */
export default function LegalDraft({ title }) {
  return (
    <AuthCentered>
      <AuthCard title={title} subtitle="The final text is being prepared." width="lg">
        <div className={styles.form}>
          <p className="bm_text_muted">
            This page will hold the full {title.toLowerCase()} before BizzMoney opens to customers. Questions? Write to{" "}
            <a className={styles.link} href="mailto:support@bizzmoney.app">
              support@bizzmoney.app
            </a>
            .
          </p>
          <Button href="/login" variant="secondary">
            Back to sign in
          </Button>
        </div>
      </AuthCard>
    </AuthCentered>
  );
}
