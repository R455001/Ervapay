"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Button from "@/components/ui/Button/Button";
import Badge, { StatusBadge } from "@/components/ui/Badge/Badge";
import SegmentedControl from "@/components/ui/SegmentedControl/SegmentedControl";
import Menu from "@/components/ui/Menu/Menu";
import DataTable from "@/components/data/DataTable/DataTable";
import { IconDownload, IconSearch, IconUserPlus } from "@/components/icons";
import { ROLES, roleLabel } from "@/lib/auth/roles";
import { formatMoney } from "@/lib/utils/format";
import { downloadCsv } from "@/lib/utils/csv";
import { ChangeRoleDialog, InviteMemberDialog, RemoveMemberDialog } from "./TeamDialogs";
import styles from "./team.module.css";

const initials = (m) =>
  (m.name || m.email)
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

function Seats({ members, limit }) {
  const active = members.filter((m) => m.status === "active").length;
  const invited = members.length - active;
  const used = Math.round((members.length / limit) * 100);
  return (
    <section className={`bm_glass ${styles.stat}`} aria-labelledby="seats-title">
      <p id="seats-title" className={styles.eyebrow}>
        Workspace seats
      </p>
      <p className={styles.seatCount}>
        <strong className="bm_tabular">{members.length}</strong>
        <span className="bm_tabular bm_text_muted"> / {limit}</span>
      </p>
      <span
        className={styles.track}
        role="meter"
        aria-label="Seats used"
        aria-valuenow={used}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <span style={{ width: `${used}%` }} />
      </span>
      <p className={styles.statNote}>
        <span className="bm_tabular">{active}</span> active · <span className="bm_tabular">{invited}</span> invited
      </p>
    </section>
  );
}

function RoleFilter({ members, value, onChange }) {
  return (
    <section className={`bm_glass ${styles.stat}`} aria-labelledby="roles-title">
      <p id="roles-title" className={styles.eyebrow}>
        Roles
      </p>
      <div className={styles.roleChips}>
        {ROLES.map((r) => {
          const on = value === r.id;
          return (
            <button
              key={r.id}
              type="button"
              className={styles.roleChip}
              data-role={r.id}
              aria-pressed={on}
              onClick={() => onChange(on ? "all" : r.id)}
            >
              <span className={styles.roleDot} aria-hidden />
              {r.label}
              <span className={`bm_tabular ${styles.roleCount}`}>{members.filter((m) => m.role === r.id).length}</span>
            </button>
          );
        })}
      </div>
      <p className={styles.statNote}>Select a role to filter the list.</p>
    </section>
  );
}

export default function TeamView({ initialMembers, cards, seatLimit, currentUserId }) {
  const router = useRouter();
  const [members, setMembers] = useState(initialMembers);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [role, setRole] = useState("all");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);

  // Card count + monthly limit per member, from the cards list.
  const cardStats = useMemo(() => {
    const stats = {};
    for (const c of cards) {
      if (c.status === "cancelled") continue;
      const s = (stats[c.holderId] ??= { count: 0, limit: 0, spent: 0 });
      s.count += 1;
      s.limit += c.limit;
      s.spent += c.spent;
    }
    return stats;
  }, [cards]);

  const shown = members.filter((m) => {
    if (status !== "all" && m.status !== status) return false;
    if (role !== "all" && m.role !== role) return false;
    if (query) {
      const hay = `${m.name} ${m.email} ${m.title} ${roleLabel(m.role)}`.toLowerCase();
      if (!hay.includes(query.trim().toLowerCase())) return false;
    }
    return true;
  });
  const seatsFull = members.length >= seatLimit;

  function invite({ email, role: newRole, limitOn, limit }) {
    setMembers((list) => [
      ...list,
      {
        id: `inv_${email}`,
        name: "",
        title: "",
        email,
        role: newRole,
        status: "invited",
        invited: "Invited just now",
        expires: "Expires in 7 days",
        defaultLimit: limitOn ? limit : null,
      },
    ]);
    setInviteOpen(false);
    toast.success("Invite sent", { description: `${email} can join as ${roleLabel(newRole)}.` });
  }

  function saveRole(member, newRole) {
    setMembers((list) => list.map((m) => (m.id === member.id ? { ...m, role: newRole } : m)));
    setEditing(null);
    toast.success(`${member.name || member.email} is now ${roleLabel(newRole)}`);
  }

  function remove(member) {
    setMembers((list) => list.filter((m) => m.id !== member.id));
    setRemoving(null);
    toast.success(member.status === "invited" ? "Invite revoked" : `${member.name} removed`);
  }

  const resend = (m) => toast.success("Invite sent again", { description: `${m.email} · expires in 7 days` });

  function exportCsv() {
    downloadCsv("bizzmoney-team.csv", shown, [
      { header: "Name", value: (m) => m.name },
      { header: "Email", value: (m) => m.email },
      { header: "Role", value: (m) => roleLabel(m.role) },
      { header: "Status", value: (m) => (m.status === "active" ? "Active" : "Invited") },
      { header: "Cards", value: (m) => cardStats[m.id]?.count ?? 0 },
      { header: "Last active", value: (m) => m.lastActive ?? "" },
    ]);
  }

  function menuItems(m) {
    const self = m.id === currentUserId;
    if (m.status === "invited")
      return [
        { label: "Resend invite", onSelect: () => resend(m) },
        { label: "Change role", onSelect: () => setEditing(m) },
        "separator",
        { label: "Revoke invite", tone: "danger", onSelect: () => setRemoving(m) },
      ];
    return [
      { label: m.owner ? "Owner is always Admin" : "Change role", disabled: m.owner, onSelect: () => setEditing(m) },
      { label: "View cards", onSelect: () => router.push("/cards") },
      "separator",
      {
        label: self ? "You can't remove yourself" : "Remove from workspace",
        tone: "danger",
        disabled: self || m.owner,
        onSelect: () => setRemoving(m),
      },
    ];
  }

  const columns = [
    {
      key: "member",
      header: "Member",
      sortable: true,
      sortValue: (m) => (m.name || m.email).toLowerCase(),
      render: (m) => (
        <span className={styles.member}>
          <span className={styles.avatar} data-invited={m.status === "invited" || undefined} aria-hidden>
            {initials(m)}
          </span>
          <span className={styles.memberText}>
            <span className={styles.memberName}>
              <span>{m.name || m.email}</span>
              {m.title && <span className={styles.memberTitle}>{m.title}</span>}
              {m.owner && <span className={styles.ownerTag}>Owner</span>}
              {m.id === currentUserId && <span className="bm_text_muted">(you)</span>}
            </span>
            <span className={styles.memberEmail}>{m.name ? m.email : "Waiting to accept"}</span>
          </span>
        </span>
      ),
    },
    {
      key: "role",
      header: "Role",
      sortable: true,
      sortValue: (m) => roleLabel(m.role),
      render: (m) => (
        <span className={styles.rolePill} data-role={m.role}>
          <span className={styles.roleDot} aria-hidden />
          {roleLabel(m.role)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (m) =>
        m.status === "active" ? (
          <StatusBadge status="active" />
        ) : (
          <Badge tone="info" dot>
            Invited
          </Badge>
        ),
    },
    {
      key: "cards",
      header: "Cards & monthly limit",
      render: (m) => {
        const s = cardStats[m.id];
        if (!s)
          return (
            <span className="bm_text_muted">
              {m.defaultLimit ? `Default ${formatMoney(m.defaultLimit, { decimals: 0 })}/mo` : "No cards yet"}
            </span>
          );
        const used = Math.min(100, Math.round((s.spent / s.limit) * 100));
        return (
          <span className={styles.cards}>
            <span className="bm_tabular">
              {s.count} {s.count === 1 ? "card" : "cards"} · {formatMoney(s.limit, { decimals: 0 })}/mo
            </span>
            <span
              className={styles.track}
              role="meter"
              aria-label={`${used}% of monthly limit used`}
              aria-valuenow={used}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span style={{ width: `${used}%` }} />
            </span>
          </span>
        );
      },
    },
    {
      key: "lastActive",
      header: "Last active",
      render: (m) => (
        <span className={styles.memberText}>
          <span className={m.status === "invited" ? styles.pendingText : undefined}>
            {m.status === "invited" ? m.invited : m.lastActive}
          </span>
          <span className={styles.memberSub}>{m.status === "invited" ? m.expires : m.device}</span>
        </span>
      ),
    },
    {
      key: "actions",
      header: <span className="bm_sr_only">Actions</span>,
      align: "right",
      render: (m) => (
        <span className={styles.actions}>
          {m.status === "invited" && (
            <button type="button" className={styles.resend} onClick={() => resend(m)}>
              Resend
            </button>
          )}
          <Menu label={`Actions for ${m.name || m.email}`} items={menuItems(m)} />
        </span>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.head}>
        <p className={styles.headText}>
          Invite people and choose what they can do. Only Admins and Sub Admins see this page.
        </p>
        <div className={styles.headActions}>
          <Button variant="secondary" icon={<IconDownload size={16} />} onClick={exportCsv}>
            Export CSV
          </Button>
          <Button icon={<IconUserPlus size={18} />} onClick={() => setInviteOpen(true)} disabled={seatsFull}>
            Invite member
          </Button>
        </div>
      </div>
      {seatsFull && (
        <p className={styles.seatsFull} role="status">
          All {seatLimit} seats are in use. Remove someone or revoke an invite to add a new member.
        </p>
      )}

      <div className={styles.stats}>
        <Seats members={members} limit={seatLimit} />
        <RoleFilter members={members} value={role} onChange={setRole} />
      </div>

      <section className={`bm_glass ${styles.tablePanel}`} aria-label="Team members">
        <div className={styles.toolbar}>
          <label className={styles.search}>
            <IconSearch size={18} className={styles.searchIcon} />
            <span className="bm_sr_only">Search members</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, email or role…"
              className={styles.searchInput}
            />
          </label>
          <SegmentedControl
            label="Member status"
            value={status}
            onChange={setStatus}
            options={[
              { value: "all", label: "All" },
              { value: "active", label: "Active" },
              { value: "invited", label: "Invited" },
            ]}
          />
        </div>
        <DataTable
          key={`${status}-${role}-${query}`}
          caption="Team members"
          columns={columns}
          rows={shown}
          pagination
          emptyMessage={
            query || role !== "all" || status !== "all" ? "No members match these filters." : "No members yet."
          }
        />
      </section>

      <InviteMemberDialog open={inviteOpen} onOpenChange={setInviteOpen} members={members} onInvite={invite} />
      {editing && (
        <ChangeRoleDialog
          key={editing.id}
          member={editing}
          onOpenChange={(v) => !v && setEditing(null)}
          onSave={saveRole}
        />
      )}
      {removing && (
        <RemoveMemberDialog
          member={removing}
          cardCount={cardStats[removing.id]?.count ?? 0}
          onOpenChange={(v) => !v && setRemoving(null)}
          onConfirm={remove}
        />
      )}
    </div>
  );
}
