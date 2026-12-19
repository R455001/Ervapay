import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { REFERRAL, REFERRALS } from "@/lib/dev/demo-credit";
import Refer from "../_components/Refer";

export const metadata = { title: "Refer & Earn" };

// BE-6: referral codes, sign-ups and reward payouts.
export default function ReferPage() {
  return (
    <DemoStates skeleton={<PageSkeleton variant="list" />} errorTitle="Referrals didn't load">
      <Refer referral={REFERRAL} referrals={REFERRALS} />
    </DemoStates>
  );
}
