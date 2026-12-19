"use client";

import { useState } from "react";
import { toast } from "sonner";
import Button from "@/components/ui/Button/Button";
import Modal, { ModalClose } from "@/components/ui/Modal/Modal";
import { finishBankLinkAction, startBankLinkAction } from "@/lib/demo/actions/money";
import styles from "./banks.module.css";

/**
 * Links a bank (demo): the server "finds" a demo bank, the agency authorizes
 * ACH transfers here, and the bank is saved. The real app opened Stripe
 * Financial Connections between those steps.
 * `children(start, busy)` renders the trigger, so the same flow backs both buttons on the page.
 */
export default function BankLinkButton({ children }) {
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState(null); // { bank, holder } waiting for authorization

  async function start() {
    setBusy(true);
    try {
      const setup = await startBankLinkAction();
      if (setup.error) return toast.error(setup.error);
      setPending({ bank: setup.bank, holder: setup.holderName });
    } finally {
      setBusy(false);
    }
  }

  async function authorize() {
    setBusy(true);
    try {
      const res = await finishBankLinkAction(pending.bank);
      if (res.error) return toast.error(res.error);
      toast.success(`${res.bank.name} •••• ${res.bank.last4} linked`);
      setPending(null);
    } finally {
      setBusy(false);
    }
  }

  const bank = pending?.bank;
  return (
    <>
      {children(start, busy)}
      <Modal
        open={Boolean(pending)}
        onOpenChange={(open) => !open && !busy && setPending(null)}
        size="sm"
        title="Authorize ACH transfers"
        description={bank ? `${bank.name} •••• ${bank.last4}` : undefined}
        footer={
          <>
            <ModalClose>
              <Button variant="ghost" disabled={busy}>
                Cancel
              </Button>
            </ModalClose>
            <Button onClick={authorize} loading={busy}>
              Authorize and link
            </Button>
          </>
        }
      >
        <p className={styles.mandate}>
          By clicking Authorize and link, you authorize BizzMoney to debit this bank account when you add funds, and to
          credit it when you withdraw, on behalf of {pending?.holder || "your business"}. Each debit is for the amount
          you choose. This authorization stays in place until you remove the bank in BizzMoney; removing it doesn&apos;t
          cancel transfers already started.
        </p>
      </Modal>
    </>
  );
}
