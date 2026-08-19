"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark, faCheck, faTrash } from "@fortawesome/free-solid-svg-icons";
import { createClient } from "@/lib/supabase/client";
import { Contact } from "@/lib/types";

type Props = {
  open: boolean;
  onClose: () => void;
  onSaved?: () => void;
  onDeleted?: () => void;
  /** Pass an existing contact to edit it; omit/null to create a new one. */
  contact?: Contact | null;
};

export default function AddContactModal({
  open,
  onClose,
  onSaved,
  onDeleted,
  contact,
}: Props) {
  const isEditing = !!contact;

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setConfirmingDelete(false);
    if (contact) {
      setName(contact.name);
      setPhone(contact.phone ?? "");
      setNotes(contact.notes ?? "");
    } else {
      setName("");
      setPhone("");
      setNotes("");
    }
  }, [open, contact]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Name is required.");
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

      const payload = {
        name: name.trim(),
        phone: phone.trim() || null,
        notes: notes.trim() || null,
      };

      if (isEditing && contact) {
        const { error: updateError } = await supabase
          .from("contacts")
          .update(payload)
          .eq("id", contact.id);
        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase.from("contacts").insert({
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
    if (!contact) return;
    setDeleting(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: deleteError } = await supabase
        .from("contacts")
        .delete()
        .eq("id", contact.id);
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
                {isEditing ? "Edit Person" : "Add Person"}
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
                  Name
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ahmad"
                  className="w-full mt-1 bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl px-4 py-2.5 text-sm text-ink-900 dark:text-cream-100 outline-none focus:ring-2 focus:ring-gold-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-ink-500 dark:text-dark-textMuted">
                  Phone (optional)
                </label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  type="tel"
                  placeholder="e.g. 070 123 4567"
                  className="w-full mt-1 bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl px-4 py-2.5 text-sm text-ink-900 dark:text-cream-100 outline-none focus:ring-2 focus:ring-gold-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-ink-500 dark:text-dark-textMuted">
                  Comments (optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Neighbor, runs the corner shop"
                  rows={3}
                  className="w-full mt-1 bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl px-4 py-2.5 text-sm text-ink-900 dark:text-cream-100 outline-none focus:ring-2 focus:ring-gold-400 resize-none"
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
              {saving ? "Saving..." : isEditing ? "Save Changes" : "Add Person"}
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
                    Remove Person
                  </button>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs text-ink-500 dark:text-dark-textMuted">
                      Their loan records stay in history, just no longer linked
                      to a profile.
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
