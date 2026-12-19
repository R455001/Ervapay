import AuthSplit from "@/components/auth/AuthSplit";
import { IconUserPlus } from "@/components/icons";
import RegisterForm from "./_components/RegisterForm";

export const metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <AuthSplit
      icon={IconUserPlus}
      chips={["No fee to issue cards", "Set up in minutes"]}
      heading="Money and cards for your team, set up in minutes."
      text="Built for growth teams, agencies and online businesses that spend on ads every day."
    >
      <RegisterForm />
    </AuthSplit>
  );
}
