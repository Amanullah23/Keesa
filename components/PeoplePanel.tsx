"use client";

import { motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faUser,
  faPhone,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { Contact } from "@/lib/types";

type Props = {
  contacts: Contact[];
  loading: boolean;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onEdit: (contact: Contact) => void;
  onAddNew: () => void;
};

export default function PeoplePanel({
  contacts,
  loading,
  selectedId,
  onSelect,
  onEdit,
  onAddNew,
}: Props) {
  return (
    <div className="w-full lg:w-72 shrink-0">
      <div className="bg-white dark:bg-dark-surface rounded-xl3 p-5 shadow-soft lg:sticky lg:top-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-ink-900 dark:text-cream-100">
            People
          </h3>
          <motion.button
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            onClick={onAddNew}
            className="w-7 h-7 rounded-full bg-gold-500 text-white flex items-center justify-center"
            aria-label="Add person"
          >
            <FontAwesomeIcon icon={faPlus} className="text-xs" />
          </motion.button>
        </div>

        {selectedId && (
          <button
            onClick={() => onSelect(null)}
            className="w-full flex items-center justify-between mb-3 text-[11px] font-semibold text-gold-600 bg-gold-500/10 px-2.5 py-1.5 rounded-lg"
          >
            Filtering by person
            <FontAwesomeIcon icon={faXmark} className="text-[10px]" />
          </button>
        )}

        {loading ? (
          <p className="text-sm text-ink-300 dark:text-dark-textFaint text-center py-6">
            Loading...
          </p>
        ) : contacts.length === 0 ? (
          <div className="text-center py-6">
            <FontAwesomeIcon
              icon={faUser}
              className="text-2xl text-ink-300 dark:text-dark-textFaint mb-2"
            />
            <p className="text-xs text-ink-300 dark:text-dark-textFaint">
              No people yet. Add friends, shops, or anyone you lend to or borrow
              from.
            </p>
          </div>
        ) : (
          <div className="space-y-1.5 max-h-96 overflow-y-auto">
            {contacts.map((c, i) => {
              const isActive = selectedId === c.id;
              return (
                <motion.button
                  key={c.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.03, 0.3) }}
                  onClick={() => onSelect(isActive ? null : c.id)}
                  onDoubleClick={() => onEdit(c)}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors ${
                    isActive
                      ? "bg-gold-500/15 ring-1 ring-gold-400"
                      : "hover:bg-cream-100 dark:hover:bg-dark-surfaceAlt"
                  }`}
                >
                  <span className="w-8 h-8 rounded-full bg-violet-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {c.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-ink-900 dark:text-cream-100 truncate">
                      {c.name}
                    </p>
                    {c.phone && (
                      <p className="text-[11px] text-ink-300 dark:text-dark-textFaint flex items-center gap-1">
                        <FontAwesomeIcon
                          icon={faPhone}
                          className="text-[9px]"
                        />
                        {c.phone}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(c);
                    }}
                    className="text-[10px] font-semibold text-ink-300 dark:text-dark-textFaint hover:text-ink-700 dark:hover:text-cream-100 px-1.5 shrink-0"
                  >
                    Edit
                  </button>
                </motion.button>
              );
            })}
          </div>
        )}

        <p className="text-[10px] text-ink-300 dark:text-dark-textFaint mt-4 text-center">
          Click a person to filter their records · double-click or "Edit" to
          edit
        </p>
      </div>
    </div>
  );
}
