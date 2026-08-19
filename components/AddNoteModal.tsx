"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faXmark,
  faCheck,
  faTrash,
  faThumbtack,
} from "@fortawesome/free-solid-svg-icons";
import { createClient } from "@/lib/supabase/client";
import { Note, NoteType } from "@/lib/types";
import { NOTE_TYPES } from "@/lib/note-types";

type Props = {
  open: boolean;
  onClose: () => void;
  onSaved?: () => void;
  onDeleted?: () => void;
  /** Pass an existing note to edit it; omit/null to create a new one. */
  note?: Note | null;
  initialType?: NoteType;
};

export default function AddNoteModal({
  open,
  onClose,
  onSaved,
  onDeleted,
  note,
  initialType,
}: Props) {
  const isEditing = !!note;

  const [type, setType] = useState<NoteType>("note");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [pinned, setPinned] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setConfirmingDelete(false);
    if (note) {
      setType(note.type);
      setTitle(note.title);
      setContent(note.content);
      setDate(note.occurred_at);
      setPinned(note.is_pinned);
    } else {
      setType(initialType ?? "note");
      setTitle("");
      setContent("");
      setDate(new Date().toISOString().slice(0, 10));
      setPinned(false);
    }
  }, [open, note, initialType]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Give it a title.");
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
        title: title.trim(),
        content: content.trim(),
        type,
        occurred_at: date,
        is_pinned: pinned,
      };

      if (isEditing && note) {
        const { error: updateError } = await supabase
          .from("notes")
          .update({ ...payload, updated_at: new Date().toISOString() })
          .eq("id", note.id);
        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase.from("notes").insert({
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
    if (!note) return;
    setDeleting(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: deleteError } = await supabase
        .from("notes")
        .delete()
        .eq("id", note.id);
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
            className="w-full max-w-lg bg-white dark:bg-dark-surface rounded-xl3 p-6 shadow-card max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-lg font-bold text-ink-900 dark:text-cream-100">
                {isEditing ? "Edit Note" : "New Note"}
              </h2>
              <div className="flex items-center gap-1">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => setPinned((v) => !v)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                    pinned
                      ? "bg-gold-500 text-white"
                      : "bg-cream-100 dark:bg-dark-surfaceAlt text-ink-400 dark:text-dark-textFaint"
                  }`}
                  aria-label="Pin note"
                  title={pinned ? "Pinned" : "Pin this note"}
                >
                  <FontAwesomeIcon icon={faThumbtack} className="text-[11px]" />
                </motion.button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-8 h-8 rounded-full bg-cream-100 dark:bg-dark-surfaceAlt flex items-center justify-center text-ink-500 dark:text-dark-textMuted"
                >
                  <FontAwesomeIcon icon={faXmark} />
                </button>
              </div>
            </div>

            {/* type picker */}
            <div className="grid grid-cols-4 gap-2 mb-4">
              {NOTE_TYPES.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setType(t.key)}
                  className={`flex flex-col items-center gap-1.5 py-2.5 rounded-xl border-2 transition-colors ${
                    type === t.key
                      ? "border-gold-400 bg-gold-500/10"
                      : "border-transparent bg-cream-100 dark:bg-dark-surfaceAlt"
                  }`}
                >
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center text-white"
                    style={{ backgroundColor: t.color }}
                  >
                    <FontAwesomeIcon icon={t.icon} className="text-[11px]" />
                  </span>
                  <span className="text-[10px] font-semibold text-ink-700 dark:text-cream-200">
                    {t.label}
                  </span>
                </button>
              ))}
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-ink-500 dark:text-dark-textMuted">
                  Title
                </label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. A good day"
                  className="w-full mt-1 bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl px-4 py-2.5 text-sm text-ink-900 dark:text-cream-100 outline-none focus:ring-2 focus:ring-gold-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-ink-500 dark:text-dark-textMuted">
                  {type === "diary"
                    ? "What happened"
                    : type === "story"
                      ? "Your story"
                      : "Details"}
                </label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write as much as you like..."
                  rows={8}
                  className="w-full mt-1 bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl px-4 py-2.5 text-sm text-ink-900 dark:text-cream-100 outline-none focus:ring-2 focus:ring-gold-400 resize-y leading-relaxed"
                />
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
            </div>

            {error && <p className="text-xs text-coral-500 mt-3">{error}</p>}

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={saving || deleting}
              className="w-full mt-5 flex items-center justify-center gap-2 bg-gold-500 hover:bg-gold-600 disabled:opacity-60 text-white text-sm font-semibold py-3 rounded-xl shadow-glow transition-colors"
            >
              <FontAwesomeIcon icon={faCheck} className="text-xs" />
              {saving ? "Saving..." : isEditing ? "Save Changes" : "Save Note"}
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
                    Delete Note
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <p className="text-xs text-ink-500 dark:text-dark-textMuted flex-1">
                      Delete this note?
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
