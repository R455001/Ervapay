import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { FAQ, SUPPORT_EMAIL, TICKETS, TOPICS } from "@/lib/dev/demo-support";
import Support from "./_components/Support";

export const metadata = { title: "Help & Support" };

// BE-7: help articles from the CMS, tickets from the support inbox.
export default function SupportPage() {
  return (
    <DemoStates skeleton={<PageSkeleton variant="list" />} errorTitle="Help didn't load">
      <Support faq={FAQ} topics={TOPICS} initialTickets={TICKETS} email={SUPPORT_EMAIL} />
    </DemoStates>
  );
}
