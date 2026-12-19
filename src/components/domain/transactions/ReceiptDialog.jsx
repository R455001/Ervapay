"use client";

import { useState } from "react";
import Button from "@/components/ui/Button/Button";
import Modal, { ModalClose } from "@/components/ui/Modal/Modal";
import FileDrop from "@/components/ui/FileDrop/FileDrop";
import { IconDocument } from "@/components/icons";
import { formatMoney } from "@/lib/utils/format";
import styles from "./cells.module.css";

/**
 * Receipt for one transaction: view what's attached, or upload one.
 * Demo: attached receipts show the transaction's details as a receipt;
 * BE: the stored file (PDF/image) from S3 through a short-lived link.
 */
export default function ReceiptDialog({ row, mode, file, onClose, onSaved, onReplace }) {
  const [picked, setPicked] = useState(null);
  const upload = mode === "upload";

  return (
    <Modal
      open
      onOpenChange={(v) => !v && onClose()}
      title={upload ? `Upload receipt · ${row.merchant}` : `Receipt · ${row.merchant}`}
      description={`${row.date}, ${row.time} · ${formatMoney(Math.abs(row.amount))}`}
      footer={
        upload ? (
          <>
            <ModalClose>
              <Button variant="secondary">Cancel</Button>
            </ModalClose>
            <Button disabled={!picked} onClick={() => onSaved(picked)}>
              Save receipt
            </Button>
          </>
        ) : (
          <>
            <Button variant="secondary" onClick={onReplace}>
              Replace
            </Button>
            <ModalClose>
              <Button>Done</Button>
            </ModalClose>
          </>
        )
      }
    >
      {upload ? (
        <FileDrop
          title="Receipt or invoice"
          description="PDF, JPG or PNG, up to 10 MB."
          value={picked}
          onChange={setPicked}
        />
      ) : (
        <div className={styles.receipt}>
          {file && (
            <p className={styles.receiptFile}>
              <IconDocument size={16} aria-hidden />
              {file.name}
            </p>
          )}
          <dl className={styles.receiptLines}>
            <div>
              <dt>Merchant</dt>
              <dd>{row.merchant}</dd>
            </div>
            <div>
              <dt>Description</dt>
              <dd>{row.detail}</dd>
            </div>
            <div>
              <dt>Date</dt>
              <dd>
                {row.date}, {row.time}
              </dd>
            </div>
            {row.card && (
              <div>
                <dt>Card</dt>
                <dd className="bm_tabular">•••• {row.card}</dd>
              </div>
            )}
            <div className={styles.receiptTotal}>
              <dt>Total</dt>
              <dd className="bm_tabular">{formatMoney(Math.abs(row.amount))}</dd>
            </div>
          </dl>
        </div>
      )}
    </Modal>
  );
}
