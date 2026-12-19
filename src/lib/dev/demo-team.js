/**
 * Demo workspace members for Team & access (D1). Ids u1–u5 match TEAM and
 * the cardholders in demo-data.js, so card counts come from CARDS.
 * BE-1: members + invitations come from the users / invitations tables.
 * Emails use the reserved .example domain.
 */
export const SEAT_LIMIT = 15;

export const MEMBERS = [
  {
    id: "u1",
    name: "Alex Vance",
    title: "Founder",
    email: "alex@apexgrowth.example",
    role: "admin",
    status: "active",
    owner: true,
    lastActive: "2 min ago",
    device: "Chrome · macOS",
  },
  {
    id: "u5",
    name: "Elena Rostova",
    title: "Operations Lead",
    email: "elena@apexgrowth.example",
    role: "finance",
    status: "active",
    lastActive: "1 hour ago",
    device: "Safari · iOS",
  },
  {
    id: "u4",
    name: "Marcus Brody",
    title: "Growth Marketer",
    email: "marcus@apexgrowth.example",
    role: "ad_manager",
    status: "active",
    lastActive: "Yesterday, 4:15 PM",
    device: "Chrome · Windows",
  },
  {
    id: "u3",
    name: "David Miller",
    title: "Tech Lead",
    email: "david@apexgrowth.example",
    role: "sub_admin",
    status: "active",
    lastActive: "3 days ago",
    device: "Firefox · Linux",
  },
  {
    id: "u2",
    name: "Sarah Chen",
    title: "Media Buyer",
    email: "sarah@apexgrowth.example",
    role: "ad_manager",
    status: "active",
    lastActive: "5 days ago",
    device: "Chrome · macOS",
  },
  {
    id: "u6",
    name: "Liam Gallagher",
    title: "Accounting",
    email: "liam@apexgrowth.example",
    role: "finance",
    status: "active",
    lastActive: "2 weeks ago",
    device: "Edge · Windows",
  },
  {
    id: "u7",
    name: "Rachel Adams",
    title: "Paid Social",
    email: "rachel@apexgrowth.example",
    role: "ad_manager",
    status: "invited",
    invited: "Invited 2 days ago",
    expires: "Expires in 5 days",
    defaultLimit: 5000,
  },
  {
    id: "u8",
    name: "",
    title: "",
    email: "julian@apexgrowth.example",
    role: "sub_admin",
    status: "invited",
    invited: "Invited today",
    expires: "Expires in 7 days",
  },
];
