"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark, faCheck, faTrash } from "@fortawesome/free-solid-svg-icons";
import { createClient } from "@/lib/supabase/client";
import { BorrowedItem, Contact, ItemDirection } from "@/lib/types";

type Props = {
  open: boolean;
  onClose: () => void;
  onSaved?: () => void;
  onDeleted?: () => void;
  /** Pass an existing item to edit it; omit/null to create a new one. */
  item?: BorrowedItem | null;
  contacts: Contact[];
  initialContactId?: string | null;
  onAddPerson?: () => void;
};

export default function AddItemModal({
  open,
  onClose,
  onSaved,
  onDeleted,
  item,
  contacts,
  initialContactId,
  onAddPerson,
}: Props) {
  const isEditing = !!item;

  const [direction, setDirection] = useState<ItemDirection>("borrowed");
  const [contactId, setContactId] = useState("");
  const [itemName, setItemName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setConfirmingDelete(false);

    if (item) {
      setDirection(item.direction);
      const matched =
        item.contact_id ??
        contacts.find((c) => c.name === item.person_name)?.id ??
        "";
      setContactId(matched);
      setItemName(item.item_name);
      setQuantity(item.quantity ?? "");
      setDate(item.occurred_at);
      setNote(item.note ?? "");
    } else {
      setDirection("borrowed");
      setContactId(initialContactId ?? "");
      setItemName("");
      setQuantity("");
      setDate(new Date().toISOString().slice(0, 10));
      setNote("");
    }
  }, [open, item, initialContactId, contacts]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!contactId) {
      setError("Please select a person.");
      return;
    }
    if (!itemName.trim()) {
      setError("Item name is required.");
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

      const selectedContact = contacts.find((c) => c.id === contactId);

      const payload = {
        contact_id: contactId,
        person_name: selectedContact?.name ?? "",
        direction,
        item_name: itemName.trim(),
        quantity: quantity.trim() || null,
        note: note.trim() || null,
        occurred_at: date,
      };

      if (isEditing && item) {
        const { error: updateError } = await supabase
          .from("item_loans")
          .update(payload)
          .eq("id", item.id);
        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from("item_loans")
          .insert({
            user_id: userData.user.id,
            ...payload,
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
    if (!item) return;
    setDeleting(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: deleteError } = await supabase
        .from("item_loans")
        .delete()
        .eq("id", item.id);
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
                {isEditing ? "Edit Item" : "Add Item"}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-cream-100 dark:bg-dark-surfaceAlt flex items-center justify-center text-ink-500 dark:text-dark-textMuted"
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>

            {/* direction toggle */}
            <div className="flex bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl p-1 mb-4">
              <button
                type="button"
                onClick={() => setDirection("borrowed")}
                className={`flex-1 text-sm font-semibold py-2 rounded-lg transition-colors ${
                  direction === "borrowed"
                    ? "bg-white dark:bg-dark-surface shadow-soft text-coral-500"
                    : "text-ink-300 dark:text-dark-textFaint"
                }`}
              >
                Borrowed (theirs)
              </button>
              <button
                type="button"
                onClick={() => setDirection("lent")}
                className={`flex-1 text-sm font-semibold py-2 rounded-lg transition-colors ${
                  direction === "lent"
                    ? "bg-white dark:bg-dark-surface shadow-soft text-mint-500"
                    : "text-ink-300 dark:text-dark-textFaint"
                }`}
              >
                Lent (mine)
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-ink-500 dark:text-dark-textMuted">
                    {direction === "borrowed" ? "Borrowed From" : "Lent To"}
                  </label>
                  {onAddPerson && (
                    <button
                      type="button"
                      onClick={onAddPerson}
                      className="text-[11px] font-semibold text-gold-600 hover:text-gold-700"
                    >
                      + New person
                    </button>
                  )}
                </div>
                {contacts.length === 0 ? (
                  <p className="mt-1 text-xs text-ink-500 dark:text-dark-textMuted bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl px-4 py-2.5">
                    No people yet — add one first.
                  </p>
                ) : (
                  <select
                    value={contactId}
                    onChange={(e) => setContactId(e.target.value)}
                    className="w-full mt-1 bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl px-4 py-2.5 text-sm text-ink-900 dark:text-cream-100 outline-none focus:ring-2 focus:ring-gold-400"
                  >
                    <option value="" disabled>
                      Select a person...
                    </option>
                    {contacts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="text-xs font-semibold text-ink-500 dark:text-dark-textMuted">
                    Item
                  </label>
                  <input
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                    placeholder="e.g. Book, Sugar"
                    className="w-full mt-1 bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl px-4 py-2.5 text-sm text-ink-900 dark:text-cream-100 outline-none focus:ring-2 focus:ring-gold-400"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink-500 dark:text-dark-textMuted">
                    Qty
                  </label>
                  <input
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="1 kg"
                    className="w-full mt-1 bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl px-3 py-2.5 text-sm text-ink-900 dark:text-cream-100 outline-none focus:ring-2 focus:ring-gold-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-ink-500 dark:text-dark-textMuted">
                  Date
                </label>
                <input
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  type="date"
                  className="w-full mt-1 bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl px-4 py-2.5 text-sm text-ink-900 dark:text-cream-100 outline-none focus:ring-2 focus:ring-gold-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-ink-500 dark:text-dark-textMuted">
                  Note (optional)
                </label>
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Blue notebook, for the exam"
                  className="w-full mt-1 bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl px-4 py-2.5 text-sm text-ink-900 dark:text-cream-100 outline-none focus:ring-2 focus:ring-gold-400"
                />
              </div>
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
              {saving ? "Saving..." : isEditing ? "Save Changes" : "Save Item"}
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
                    Delete Item
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <p className="text-xs text-ink-500 dark:text-dark-textMuted flex-1">
                      Delete this record?
                    </p>
                    <button
                      type="button"
                      onClick={() => setConfirmingDelete(false)}
                      className="text-xs font-semibold text-ink-500 dark:text-dark-textMuted px-3 py-2 rounded-lg bg-cream-100 dark:bg-dark-surfaceAlt"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleDelete}
                      disabled={deleting}
                      className="text-xs font-semibold text-white px-3 py-2 rounded-lg bg-coral-500 hover:bg-coral-500/90 disabled:opacity-60"
                    >
                      {deleting ? "Deleting..." : "Confirm Delete"}
                    </button>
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
