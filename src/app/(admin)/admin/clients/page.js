import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { ADMIN_CLIENTS } from "@/lib/dev/demo-admin";
import AdminClients from "../_components/AdminClients";

export const metadata = { title: "Clients" };

// BE-6: clients across agencies from the admin APIs (search server-side).
export default function AdminClientsPage() {
  return (
    <DemoStates
      empty={<AdminClients clients={[]} />}
      skeleton={<PageSkeleton variant="list" />}
      errorTitle="Clients didn't load"
    >
      <AdminClients clients={ADMIN_CLIENTS} />
    </DemoStates>
  );
}
