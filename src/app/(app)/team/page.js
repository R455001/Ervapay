import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { CARDS } from "@/lib/dev/demo-data";
import { MEMBERS, SEAT_LIMIT } from "@/lib/dev/demo-team";
import TeamView from "./_components/TeamView";

export const metadata = { title: "Team & Access" };

// BE-1: members, invitations and seats come from the workspace API, and the
// page is only reachable for Admin / Sub Admin (proxy + server guard).
export default function TeamPage() {
  return (
    <DemoStates
      empty={<TeamView initialMembers={MEMBERS.slice(0, 1)} cards={[]} seatLimit={SEAT_LIMIT} currentUserId="u1" />}
      skeleton={<PageSkeleton variant="list" />}
      errorTitle="Your team didn't load"
    >
      <TeamView initialMembers={MEMBERS} cards={CARDS} seatLimit={SEAT_LIMIT} currentUserId="u1" />
    </DemoStates>
  );
}
