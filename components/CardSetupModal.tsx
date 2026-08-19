"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark, faCheck, faTrash } from "@fortawesome/free-solid-svg-icons";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/lib/types";

type Props = {
  open: boolean;
  onClose: () => void;
  onSaved?: () => void;
  onDeleted?: () => void;
  /** Pass the existing card to edit it; omit/null to create the first one. */
  card?: Card | null;
};

const DEFAULT_GRADIENT_FROM = "#FF4FA3";
const DEFAULT_GRADIENT_TO = "#7B4FE0";

export default function CardSetupModal({
  open,
  onClose,
  onSaved,
  onDeleted,
  card,
}: Props) {
  const isEditing = !!card;

  const [holderName, setHolderName] = useState("");
  const [label, setLabel] = useState("AFN");
  const [startingBalance, setStartingBalance] = useState("0");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setConfirmingDelete(false);
    if (card) {
      setHolderName(card.holder_name);
      setLabel(card.label);
      setStartingBalance(String(card.balance));
    } else {
      setHolderName("");
      setLabel("AFN");
      setStartingBalance("0");
    }
  }, [open, card]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!holderName.trim() || !label.trim()) {
      setError("Please fill in both fields.");
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) {
        setError("You must be signed in to save this.");
        setSaving(false);
        return;
      }

      if (isEditing && card) {
        // Editing only touches label/holder name — balance changes only
        // happen through Deposit/Withdraw so there's always a matching
        // transaction record for every change.
        const { error: updateError } = await supabase
          .from("cards")
          .update({ holder_name: holderName.trim(), label: label.trim() })
          .eq("id", card.id);
        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase.from("cards").insert({
          user_id: userData.user.id,
          holder_name: holderName.trim(),
          label: label.trim(),
          last4: "",
          balance: Number(startingBalance) || 0,
          gradient_from: DEFAULT_GRADIENT_FROM,
          gradient_to: DEFAULT_GRADIENT_TO,
        });
        if (insertError) throw insertError;
      }

      onSaved?.();
      onClose();
    } catch (err: any) {
      setError(err.message ?? "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!card) return;
    setDeleting(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: deleteError } = await supabase
        .from("cards")
        .delete()
        .eq("id", card.id);
      if (deleteError) throw deleteError;
      onDeleted?.();
      onClose();
    } catch (err: any) {
      setError(err.message ?? "Failed to delete.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-ink-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="w-full max-w-sm bg-white dark:bg-dark-surface rounded-xl3 p-6 shadow-card"
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-lg font-bold text-ink-900 dark:text-cream-100">
                {isEditing ? "Edit Bank Card" : "Add Bank Card"}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-cream-100 dark:bg-dark-surfaceAlt flex items-center justify-center text-ink-500 dark:text-dark-textMuted"
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-ink-500 dark:text-dark-textMuted">
                  Bank / Card Name
                </label>
                <input
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="e.g. Azizi Bank, AFN"
                  className="w-full mt-1 bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl px-4 py-2.5 text-sm text-ink-900 dark:text-cream-100 outline-none focus:ring-2 focus:ring-gold-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-ink-500 dark:text-dark-textMuted">
                  Account Holder
                </label>
                <input
                  value={holderName}
                  onChange={(e) => setHolderName(e.target.value)}
                  placeholder="Your name"
                  className="w-full mt-1 bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl px-4 py-2.5 text-sm text-ink-900 dark:text-cream-100 outline-none focus:ring-2 focus:ring-gold-400"
                />
              </div>

              {!isEditing && (
                <div>
                  <label className="text-xs font-semibold text-ink-500 dark:text-dark-textMuted">
                    Current Balance (AFN)
                  </label>
                  <input
                    value={startingBalance}
                    onChange={(e) => setStartingBalance(e.target.value)}
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    className="w-full mt-1 bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl px-4 py-2.5 text-sm text-ink-900 dark:text-cream-100 outline-none focus:ring-2 focus:ring-gold-400"
                  />
                  <p className="text-[11px] text-ink-300 dark:text-dark-textFaint mt-1">
                    Whatever's already in the account — this won't be logged as
                    a transaction. Use Deposit/Withdraw afterward for anything
                    new.
                  </p>
                </div>
              )}
            </div>

            {error && <p className="text-xs text-coral-500 mt-3">{error}</p>}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={saving || deleting}
              className="w-full mt-5 flex items-center justify-center gap-2 bg-gold-500 hover:bg-gold-600 disabled:opacity-60 text-white text-sm font-semibold py-3 rounded-xl shadow-glow transition-colors"
            >
              <FontAwesomeIcon icon={faCheck} className="text-xs" />
              {saving ? "Saving..." : isEditing ? "Save Changes" : "Add Card"}
            </motion.button>

            {isEditing && (
              <div className="mt-3">
                {!confirmingDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(true)}
                    disabled={saving || deleting}
                    className="w-full flex items-center justify-center gap-2 text-coral-500 text-sm font-semibold py-2.5 rounded-xl hover:bg-coral-500/10 transition-colors disabled:opacity-60"
                  >
                    <FontAwesomeIcon icon={faTrash} className="text-xs" />
                    Remove Card
                  </button>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs text-ink-500 dark:text-dark-textMuted">
                      Past deposits/withdrawals stay in your Transactions — only
                      the card itself goes away.
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmingDelete(false)}
                        className="flex-1 text-xs font-semibold text-ink-500 dark:text-dark-textMuted px-3 py-2 rounded-lg bg-cream-100 dark:bg-dark-surfaceAlt"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleDelete}
                        disabled={deleting}
                        className="flex-1 text-xs font-semibold text-white px-3 py-2 rounded-lg bg-coral-500 hover:bg-coral-500/90 disabled:opacity-60"
                      >
                        {deleting ? "Removing..." : "Confirm Remove"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
