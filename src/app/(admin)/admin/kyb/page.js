import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { KYB_DONE, KYB_QUEUE } from "@/lib/dev/demo-admin";
import KybQueue from "../_components/KybQueue";

export const metadata = { title: "KYB review" };

// BE-2/BE-6: the queue comes from KYB submissions; decisions write an audit entry.
export default function KybPage() {
  return (
    <DemoStates
      empty={<KybQueue initialQueue={[]} done={KYB_DONE} />}
      skeleton={<PageSkeleton variant="list" />}
      errorTitle="The KYB queue didn't load"
    >
      <KybQueue initialQueue={KYB_QUEUE} done={KYB_DONE} />
    </DemoStates>
  );
}
