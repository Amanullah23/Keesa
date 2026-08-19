"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark, faCheck, faTrash } from "@fortawesome/free-solid-svg-icons";
import { createClient } from "@/lib/supabase/client";
import { Category, CategoryKind } from "@/lib/types";
import { ICONS, getIcon } from "@/lib/icons";

// Directional/generic icons excluded — not meaningful as a category picker choice.
const PICKABLE_ICON_KEYS = Object.keys(ICONS).filter(
  (k) => !["faArrowUp", "faArrowDown", "faTag"].includes(k),
);

const COLOR_SWATCHES = [
  "#F65C5C", // coral
  "#F6A623", // gold
  "#17C989", // mint
  "#7B4FE0", // violet
  "#FF4FA3", // magenta
  "#3DB6E8", // blue
  "#E63A8F", // pink
  "#1C1B29", // ink
];

type Props = {
  open: boolean;
  onClose: () => void;
  onSaved?: () => void;
  onDeleted?: () => void;
  /** Pass an existing category to edit it; omit/null to create a new one. */
  category?: Category | null;
  /** Which list to add to when creating (ignored when editing). */
  initialKind?: CategoryKind;
};

export default function AddCategoryModal({
  open,
  onClose,
  onSaved,
  onDeleted,
  category,
  initialKind,
}: Props) {
  const isEditing = !!category;

  const [kind, setKind] = useState<CategoryKind>("expense");
  const [name, setName] = useState("");
  const [icon, setIcon] = useState(PICKABLE_ICON_KEYS[0]);
  const [color, setColor] = useState(COLOR_SWATCHES[0]);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setConfirmingDelete(false);
    if (category) {
      setKind(category.kind);
      setName(category.name);
      setIcon(category.icon);
      setColor(category.color);
    } else {
      setKind(initialKind ?? "expense");
      setName("");
      setIcon(PICKABLE_ICON_KEYS[0]);
      setColor(COLOR_SWATCHES[0]);
    }
  }, [open, category, initialKind]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Give it a name.");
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

      const payload = { name: name.trim(), icon, color, kind };

      if (isEditing && category) {
        const { error: updateError } = await supabase
          .from("categories")
          .update(payload)
          .eq("id", category.id);
        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from("categories")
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
    if (!category) return;
    setDeleting(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: deleteError } = await supabase
        .from("categories")
        .delete()
        .eq("id", category.id);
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
            className="w-full max-w-sm bg-white dark:bg-dark-surface rounded-xl3 p-6 shadow-card max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-lg font-bold text-ink-900 dark:text-cream-100">
                {isEditing ? "Edit Category" : "New Category"}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-cream-100 dark:bg-dark-surfaceAlt flex items-center justify-center text-ink-500 dark:text-dark-textMuted"
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>

            {/* kind toggle */}
            <div className="flex bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl p-1 mb-4">
              <button
                type="button"
                onClick={() => setKind("expense")}
                className={`flex-1 text-sm font-semibold py-2 rounded-lg transition-colors ${
                  kind === "expense"
                    ? "bg-white dark:bg-dark-surface shadow-soft text-coral-500"
                    : "text-ink-300 dark:text-dark-textFaint"
                }`}
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => setKind("income")}
                className={`flex-1 text-sm font-semibold py-2 rounded-lg transition-colors ${
                  kind === "income"
                    ? "bg-white dark:bg-dark-surface shadow-soft text-mint-500"
                    : "text-ink-300 dark:text-dark-textFaint"
                }`}
              >
                Income
              </button>
            </div>

            {/* live preview */}
            <div className="flex items-center gap-3 mb-4 bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl px-4 py-3">
              <span
                className="w-10 h-10 rounded-full flex items-center justify-center text-white shrink-0"
                style={{ backgroundColor: color }}
              >
                <FontAwesomeIcon icon={getIcon(icon)} className="text-sm" />
              </span>
              <span className="text-sm font-semibold text-ink-900 dark:text-cream-100 truncate">
                {name || "Category name"}
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-ink-500 dark:text-dark-textMuted">
                  Name
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Groceries"
                  className="w-full mt-1 bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl px-4 py-2.5 text-sm text-ink-900 dark:text-cream-100 outline-none focus:ring-2 focus:ring-gold-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-ink-500 dark:text-dark-textMuted mb-1.5 block">
                  Color
                </label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_SWATCHES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`w-8 h-8 rounded-full transition-transform ${
                        color === c
                          ? "ring-2 ring-offset-2 ring-gold-400 dark:ring-offset-dark-surface scale-105"
                          : ""
                      }`}
                      style={{ backgroundColor: c }}
                      aria-label={c}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-ink-500 dark:text-dark-textMuted mb-1.5 block">
                  Icon
                </label>
                <div className="grid grid-cols-6 gap-2 max-h-40 overflow-y-auto pr-1">
                  {PICKABLE_ICON_KEYS.map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setIcon(key)}
                      className={`aspect-square rounded-xl flex items-center justify-center transition-colors ${
                        icon === key
                          ? "bg-gold-500 text-white"
                          : "bg-cream-100 dark:bg-dark-surfaceAlt text-ink-500 dark:text-dark-textMuted hover:bg-cream-200 dark:hover:bg-dark-border"
                      }`}
                    >
                      <FontAwesomeIcon
                        icon={getIcon(key)}
                        className="text-xs"
                      />
                    </button>
                  ))}
                </div>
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
              {saving
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Add Category"}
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
                    Delete Category
                  </button>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs text-ink-500 dark:text-dark-textMuted">
                      Transactions already using this category keep their icon —
                      they just won't be grouped under it anymore.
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
                        {deleting ? "Deleting..." : "Confirm Delete"}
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
