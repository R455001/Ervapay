/**
 * Workspace roles (D1). Ids match `user.role` and the nav `roles` lists.
 * BE-1: permissions per role come from the roles table; these descriptions
 * stay as the UI copy.
 */
export const ROLES = [
  {
    id: "admin",
    label: "Admin",
    description: "Everything: money, cards, team, billing and settings.",
  },
  {
    id: "sub_admin",
    label: "Sub Admin",
    description: "Manage cards and team members, view all transactions.",
  },
  {
    id: "finance",
    label: "Finance",
    description: "Bank transfers, ledgers, client billing and exports.",
  },
  {
    id: "ad_manager",
    label: "Ad Manager",
    description: "Use assigned cards for ad spend and upload receipts.",
  },
];

export const roleLabel = (id) => [...ROLES, ...CLIENT_ROLES].find((r) => r.id === id)?.label ?? id;

/** Roles inside a client's own team (client app, REBUILD_PLAN §0.1). */
export const CLIENT_ROLES = [
  {
    id: "client_admin",
    label: "Admin",
    description: "Everything in your account: team, billing, cards and campaigns.",
  },
  {
    id: "client_member",
    label: "Campaign manager",
    description: "Builds and runs campaigns, uses the cards. No billing or team.",
  },
];

export const clientRoleLabel = (id) => CLIENT_ROLES.find((r) => r.id === id)?.label ?? id;
