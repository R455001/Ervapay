"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import Button from "@/components/ui/Button/Button";
import Badge, { StatusBadge } from "@/components/ui/Badge/Badge";
import Modal, { ModalClose } from "@/components/ui/Modal/Modal";
import Field from "@/components/ui/Field/Field";
import TextInput from "@/components/ui/TextInput/TextInput";
import ChoiceCards from "@/components/ui/ChoiceCards/ChoiceCards";
import Menu from "@/components/ui/Menu/Menu";
import Panel from "@/components/data/Panel/Panel";
import DataTable from "@/components/data/DataTable/DataTable";
import { IconSend, IconUserPlus } from "@/components/icons";
import { CLIENT_ROLES, clientRoleLabel } from "@/lib/auth/roles";
import styles from "./client-pages.module.css";

const ROLE_OPTIONS = CLIENT_ROLES.map((r) => ({ value: r.id, label: r.label, detail: r.description }));

function InviteDialog({ open, onOpenChange, members, onInvite }) {
  const taken = new Set(members.map((m) => m.email.toLowerCase()));
  const schema = z
    .object({ email: z.email("Enter a valid email"), role: z.enum(CLIENT_ROLES.map((r) => r.id)) })
    .refine((v) => !taken.has(v.email.toLowerCase()), {
      path: ["email"],
      message: "This person is already on your team",
    });
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { email: "", role: "client_member" } });

  return (
    <Modal
      open={open}
      onOpenChange={(v) => {
        if (!v) reset();
        onOpenChange(v);
      }}
      title="Invite to your team"
      description="They get an email to join your account."
      size="lg"
      as="form"
      onSubmit={handleSubmit(async (v) => {
        await new Promise((r) => setTimeout(r, 400)); // BE-4: invite client user
        onInvite(v);
        reset();
      })}
      footer={
        <>
          <ModalClose>
            <Button variant="secondary">Cancel</Button>
          </ModalClose>
          <Button type="submit" icon={<IconSend size={16} />} loading={isSubmitting}>
            Send invite
          </Button>
        </>
      }
    >
      <div className={styles.dialogBody}>
        <Field label="Email" error={errors.email?.message}>
          {(a11y) => (
            <TextInput
              placeholder="teammate@company.com"
              {...a11y}
              {...register("email")}
              type="email"
              autoComplete="off"
              autoFocus
            />
          )}
        </Field>
        <Controller
          control={control}
          name="role"
          render={({ field }) => (
            <ChoiceCards
              label="Role"
              layout="grid"
              value={field.value}
              onChange={field.onChange}
              options={ROLE_OPTIONS}
            />
          )}
        />
      </div>
    </Modal>
  );
}

/** The client's own team (client admins only). The agency's team is separate. */
export default function ClientTeam({ initialMembers, currentUserEmail }) {
  const [members, setMembers] = useState(initialMembers);
  const [open, setOpen] = useState(false);

  const setRole = (m, role) => {
    setMembers((list) => list.map((x) => (x.id === m.id ? { ...x, role } : x)));
    toast.success(`${m.name || m.email} is now ${clientRoleLabel(role)}`);
  };
  const remove = (m) => {
    setMembers((list) => list.filter((x) => x.id !== m.id));
    toast.success(m.status === "invited" ? "Invite revoked" : `${m.name} removed`);
  };
  const admins = members.filter((m) => m.role === "client_admin" && m.status === "active").length;

  const columns = [
    {
      key: "member",
      header: "Member",
      render: (m) => (
        <span className={styles.stack}>
          <strong>
            {m.name || m.email} {m.email === currentUserEmail && <span className="bm_text_muted">(you)</span>}
          </strong>
          <span className={styles.sub}>{m.name ? m.email : "Waiting to accept"}</span>
        </span>
      ),
    },
    { key: "role", header: "Role", render: (m) => <Badge>{clientRoleLabel(m.role)}</Badge> },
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
    { key: "last", header: "Last active", render: (m) => m.lastActive },
    {
      key: "actions",
      header: <span className="bm_sr_only">Actions</span>,
      align: "right",
      render: (m) => {
        const self = m.email === currentUserEmail;
        const lastAdmin = m.role === "client_admin" && admins <= 1;
        return (
          <Menu
            label={`Actions for ${m.name || m.email}`}
            items={[
              ...CLIENT_ROLES.filter((r) => r.id !== m.role).map((r) => ({
                label: `Make ${r.label}`,
                disabled: lastAdmin,
                onSelect: () => setRole(m, r.id),
              })),
              "separator",
              {
                label: self ? "You can't remove yourself" : m.status === "invited" ? "Revoke invite" : "Remove",
                tone: "danger",
                disabled: self,
                onSelect: () => remove(m),
              },
            ]}
          />
        );
      },
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.head}>
        <p className={styles.headText}>People at your company who build and run campaigns.</p>
        <Button icon={<IconUserPlus size={18} />} onClick={() => setOpen(true)}>
          Invite member
        </Button>
      </div>
      <Panel title="Team" meta={<Badge>{members.length}</Badge>}>
        <DataTable caption="Team members" columns={columns} rows={members} emptyMessage="Only you so far." />
      </Panel>
      <InviteDialog
        open={open}
        onOpenChange={setOpen}
        members={members}
        onInvite={(v) => {
          setMembers((list) => [
            ...list,
            { id: v.email, name: "", email: v.email, role: v.role, status: "invited", lastActive: "Invited today" },
          ]);
          setOpen(false);
          toast.success("Invite sent", { description: v.email });
        }}
      />
    </div>
  );
}
