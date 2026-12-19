"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import Button from "@/components/ui/Button/Button";
import Modal, { ModalClose } from "@/components/ui/Modal/Modal";
import { IconPlus, IconShieldCheck } from "@/components/icons";
import { removeBankAction, setDefaultBankAction } from "@/lib/demo/actions/money";
import BankCard from "./BankCard";
import BankLinkButton from "./BankLinkButton";
import styles from "./banks.module.css";

/** Linked banks (C5). Banks come from the server; actions refresh the page with the new list. */
export default function BanksManager({ banks, canManage, walletOpen }) {
  const [removing, setRemoving] = useState(null);
  const [busy, startTransition] = useTransition();

  const run = (action, done) =>
    startTransition(async () => {
      const res = await action();
      if (res.error) toast.error(res.error);
      else done(res);
    });

  const setDefault = (bank) =>
    run(
      () => setDefaultBankAction(bank.id),
      () => toast.success(`${bank.bank} •••• ${bank.last4} is now your default bank`),
    );

  const confirmRemove = () =>
    run(
      () => removeBankAction(removing.id),
      () => {
        toast.success(`${removing.bank} •••• ${removing.last4} removed`);
        setRemoving(null);
      },
    );

  const canLink = canManage && walletOpen;

  return (
    <div className={styles.page}>
      <div className={styles.intro}>
        <p className={styles.introText}>
          {walletOpen
            ? "Banks you can pull money from by ACH and send withdrawals to. Your default bank is picked first in Add funds and Withdraw."
            : "You can link banks once your wallet is open — that happens when your business is verified."}
        </p>
        {canLink && (
          <div className={styles.introActions}>
            <BankLinkButton>
              {(start, linking) => (
                <Button icon={<IconPlus size={18} />} onClick={start} loading={linking}>
                  Link new bank
                </Button>
              )}
            </BankLinkButton>
          </div>
        )}
      </div>

      <ul className={styles.grid} aria-label="Linked banks">
        {banks.map((bank) => (
          <li key={bank.id}>
            <BankCard
              bank={bank}
              canManage={canManage}
              busy={busy}
              onSetDefault={() => setDefault(bank)}
              onRemove={() => setRemoving(bank)}
            />
          </li>
        ))}
        {canLink && (
          <li>
            <BankLinkButton>
              {(start, linking) => (
                <button type="button" className={styles.linkCard} onClick={start} disabled={linking}>
                  <span className={styles.linkIcon} aria-hidden>
                    <IconPlus size={22} />
                  </span>
                  <span className={styles.linkTitle}>Link a new bank</span>
                  <span className={styles.linkText}>
                    Connect instantly with your bank login, or verify with two small deposits.
                  </span>
                </button>
              )}
            </BankLinkButton>
          </li>
        )}
      </ul>

      <p className={`bm_glass ${styles.security}`}>
        <IconShieldCheck size={20} className={styles.securityIcon} />
        Banks are linked through Stripe. BizzMoney never sees your bank login and keeps only the bank name and the last
        4 digits of the account.
      </p>

      <Modal
        open={Boolean(removing)}
        onOpenChange={(open) => !open && !busy && setRemoving(null)}
        size="sm"
        title="Remove this bank?"
        description={
          removing
            ? `${removing.bank} •••• ${removing.last4} will no longer be available for transfers. Transfers already started are not affected.`
            : ""
        }
        footer={
          <>
            <ModalClose>
              <Button variant="ghost">Cancel</Button>
            </ModalClose>
            <Button variant="danger" onClick={confirmRemove} loading={busy}>
              Remove bank
            </Button>
          </>
        }
      />
    </div>
  );
}
