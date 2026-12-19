import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { LOGS } from "@/lib/dev/demo-admin";
import Logs from "../_components/Logs";

export const metadata = { title: "Logs" };

// BE-6/BE-7: API, webhook and email logs from the log store (payloads with secrets removed).
export default function LogsPage() {
  return (
    <DemoStates
      empty={<Logs initialLogs={[]} />}
      skeleton={<PageSkeleton variant="list" />}
      errorTitle="Logs didn't load"
    >
      <Logs initialLogs={LOGS} />
    </DemoStates>
  );
}
