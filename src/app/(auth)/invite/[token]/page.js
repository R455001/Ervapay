import { Suspense } from "react";
import { AuthCentered } from "@/components/auth/AuthSplit";
import { DEMO_INVITE_TOKEN } from "@/lib/dev/demo-auth";
import { DEMO_CLIENT_USER } from "@/lib/dev/demo-clients";
import AcceptInvite, { InviteExpired } from "./_components/AcceptInvite";

export const metadata = { title: "Accept invite" };

export function generateStaticParams() {
  return [{ token: DEMO_INVITE_TOKEN }];
}

/** Reads the token from the URL — inside <Suspense> (Cache Components). */
async function Invite({ params }) {
  const { token } = await params;
  // BE-4: look up the invitation (agency, client, email, expiry) by token.
  if (token !== DEMO_INVITE_TOKEN) return <InviteExpired />;
  const u = DEMO_CLIENT_USER;
  return <AcceptInvite agency={u.agency} clientName={u.businessName} name={u.name} email={u.email} />;
}

export default function InvitePage({ params }) {
  return (
    <AuthCentered>
      <Suspense fallback={null}>
        <Invite params={params} />
      </Suspense>
    </AuthCentered>
  );
}
