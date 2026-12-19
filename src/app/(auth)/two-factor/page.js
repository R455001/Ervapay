import { AuthCentered } from "@/components/auth/AuthSplit";
import TwoFactorPage from "./_components/TwoFactorPage";

export const metadata = { title: "Two-factor authentication" };

export default function Page() {
  return (
    <AuthCentered badge="Account security">
      <TwoFactorPage />
    </AuthCentered>
  );
}
