import { Suspense } from "react";
import { notFound } from "next/navigation";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import DemoStates from "@/components/dev/DemoStates";
import { AGENCIES, PLANS } from "@/lib/dev/demo-admin";
import { CLIENTS } from "@/lib/dev/demo-clients";
import { AgencyDetail } from "../../_components/Agencies";

export const metadata = { title: "Agency" };

export function generateStaticParams() {
  return AGENCIES.map((a) => ({ agencyId: a.id }));
}

/** Reads the agency id from the URL — inside <Suspense> (Cache Components). */
async function Agency({ params }) {
  const { agencyId } = await params;
  const agency = AGENCIES.find((a) => a.id === agencyId);
  if (!agency) notFound();
  return (
    <DemoStates skeleton={<PageSkeleton variant="dashboard" />} errorTitle={`${agency.name} didn't load`}>
      <AgencyDetail agency={agency} plans={PLANS} clients={agency.id === "apex" ? CLIENTS : null} />
    </DemoStates>
  );
}

// BE-6: agency, its clients and plan from the admin APIs.
export default function AgencyPage({ params }) {
  return (
    <Suspense fallback={<PageSkeleton variant="dashboard" />}>
      <Agency params={params} />
    </Suspense>
  );
}
