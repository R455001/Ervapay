import { Suspense } from "react";
import { notFound } from "next/navigation";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import DemoStates from "@/components/dev/DemoStates";
import { AGENCY, CLIENTS, clientDetail } from "@/lib/dev/demo-clients";
import ClientDetail from "../_components/ClientDetail";

export const metadata = { title: "Client" };

export function generateStaticParams() {
  return CLIENTS.map((c) => ({ clientId: c.id }));
}

/** Reads the client id from the URL — inside <Suspense> (Cache Components). */
async function Client({ params }) {
  const { clientId } = await params;
  const client = CLIENTS.find((c) => c.id === clientId);
  if (!client) notFound();
  return (
    <DemoStates skeleton={<PageSkeleton variant="dashboard" />} errorTitle={`${client.name} didn't load`}>
      <ClientDetail client={client} detail={clientDetail(client.id)} agency={AGENCY} />
    </DemoStates>
  );
}

// BE-4: client, detail and agency wallet come from the clients API.
export default function ClientPage({ params }) {
  return (
    <Suspense fallback={<PageSkeleton variant="dashboard" />}>
      <Client params={params} />
    </Suspense>
  );
}
