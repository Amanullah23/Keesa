"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMagnifyingGlass,
  faThumbtack,
  faBookOpen,
} from "@fortawesome/free-solid-svg-icons";
import Sidebar from "@/components/Sidebar";
import MobileNav from "@/components/MobileNav";
import AddNoteModal from "@/components/AddNoteModal";
import { createClient } from "@/lib/supabase/client";
import { Note, NoteType } from "@/lib/types";
import { NOTE_TYPES, getNoteTypeMeta } from "@/lib/note-types";

type FilterType = "all" | NoteType;

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function NotesClient() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  async function load() {
    setLoading(true);
    const supabase = createClient();
    const { data } = await supabase
      .from("notes")
      .select(
        "id, title, content, type, occurred_at, is_pinned, created_at, updated_at",
      )
      .order("is_pinned", { ascending: false })
      .order("occurred_at", { ascending: false });
    setNotes((data ?? []) as Note[]);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function openAdd() {
    setEditingNote(null);
    setModalOpen(true);
  }
  function openEdit(note: Note) {
    setEditingNote(note);
    setModalOpen(true);
  }
  function closeModal() {
    setModalOpen(false);
    setEditingNote(null);
  }

  async function togglePin(note: Note) {
    const supabase = createClient();
    await supabase
      .from("notes")
      .update({ is_pinned: !note.is_pinned })
      .eq("id", note.id);
    load();
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notes.filter((n) => {
      if (filter !== "all" && n.type !== filter) return false;
      if (q && !`${n.title} ${n.content}`.toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [notes, filter, query]);

  const pinned = filtered.filter((n) => n.is_pinned);
  const rest = filtered.filter((n) => !n.is_pinned);

  const FILTER_TABS: { key: FilterType; label: string }[] = [
    { key: "all", label: "All" },
    ...NOTE_TYPES.map((t) => ({ key: t.key as FilterType, label: t.label })),
  ];

  function NoteCard({ note, index }: { note: Note; index: number }) {
    const meta = getNoteTypeMeta(note.type);
    return (
      <motion.button
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: Math.min(index * 0.03, 0.3), duration: 0.3 }}
        onClick={() => openEdit(note)}
        className="text-left bg-white dark:bg-dark-surface rounded-xl3 p-4 shadow-soft hover:shadow-card transition-shadow flex flex-col h-full"
      >
        <div className="flex items-start justify-between mb-2">
          <span
            className="w-7 h-7 rounded-full flex items-center justify-center text-white shrink-0"
            style={{ backgroundColor: meta.color }}
          >
            <FontAwesomeIcon icon={meta.icon} className="text-[11px]" />
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              togglePin(note);
            }}
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
              note.is_pinned
                ? "text-gold-500"
                : "text-ink-300 dark:text-dark-textFaint hover:text-gold-500"
            }`}
            aria-label="Toggle pin"
          >
            <FontAwesomeIcon icon={faThumbtack} className="text-xs" />
          </button>
        </div>
        <h3 className="text-sm font-semibold text-ink-900 dark:text-cream-100 mb-1 line-clamp-1">
          {note.title}
        </h3>
        <p className="text-xs text-ink-500 dark:text-dark-textMuted line-clamp-3 flex-1 leading-relaxed">
          {note.content || (
            <span className="italic text-ink-300 dark:text-dark-textFaint">
              No content
            </span>
          )}
        </p>
        <p className="text-[10px] text-ink-300 dark:text-dark-textFaint mt-3">
          {meta.label} · {formatDate(note.occurred_at)}
        </p>
      </motion.button>
    );
  }

  return (
    <div className="min-h-screen flex">
      <Sidebar />

      <main className="flex-1 px-4 sm:px-6 py-6 pb-24 md:pb-6 min-w-0">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between mb-6"
          >
            <div>
              <h1 className="font-display text-xl font-bold text-ink-900 dark:text-cream-100">
                Notes
              </h1>
              <p className="text-xs text-ink-300 dark:text-dark-textFaint">
                Diary entries, stories, notes, and reminders
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={openAdd}
              className="bg-gold-500 hover:bg-gold-600 text-white text-sm font-semibold px-5 py-3 rounded-2xl shadow-glow transition-colors"
            >
              + New Note
            </motion.button>
          </motion.div>

          <div className="relative mb-4">
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-300 dark:text-dark-textFaint text-sm"
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              type="text"
              placeholder="Search notes..."
              className="w-full bg-white dark:bg-dark-surface rounded-2xl py-3 pl-11 pr-4 text-sm text-ink-900 dark:text-cream-100 shadow-soft outline-none focus:ring-2 focus:ring-gold-400"
            />
          </div>

          <div className="flex flex-wrap gap-1.5 bg-white dark:bg-dark-surface rounded-2xl p-1.5 mb-6 shadow-soft">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={`flex-1 min-w-[70px] text-xs font-semibold py-2 rounded-xl transition-colors ${
                  filter === tab.key
                    ? "bg-gold-500 text-white shadow-glow"
                    : "text-ink-500 dark:text-dark-textMuted hover:bg-cream-100 dark:hover:bg-dark-surfaceAlt"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {loading ? (
            <p className="text-sm text-ink-300 dark:text-dark-textFaint text-center py-16">
              Loading...
            </p>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center py-20 text-center">
              <FontAwesomeIcon
                icon={faBookOpen}
                className="text-3xl text-ink-300 dark:text-dark-textFaint mb-3"
              />
              <p className="text-sm font-semibold text-ink-500 dark:text-dark-textMuted">
                No notes yet
              </p>
              <p className="text-xs text-ink-300 dark:text-dark-textFaint mt-1">
                {query
                  ? "Try a different search."
                  : "Write your first entry with + New Note."}
              </p>
            </div>
          ) : (
            <>
              {pinned.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-xs font-bold text-ink-500 dark:text-dark-textMuted mb-3 flex items-center gap-1.5">
                    <FontAwesomeIcon
                      icon={faThumbtack}
                      className="text-[10px]"
                    />
                    PINNED
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {pinned.map((n, i) => (
                      <NoteCard key={n.id} note={n} index={i} />
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {rest.map((n, i) => (
                  <NoteCard key={n.id} note={n} index={i} />
                ))}
              </div>
            </>
          )}
        </div>
      </main>

      <MobileNav onAddExpense={openAdd} />

      <AddNoteModal
        open={modalOpen}
        note={editingNote}
        onClose={closeModal}
        onSaved={load}
        onDeleted={load}
      />
    </div>
  );
}
