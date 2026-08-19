"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus } from "@fortawesome/free-solid-svg-icons";
import AddCategoryModal from "@/components/AddCategoryModal";
import { useCategories } from "@/lib/hooks/useCategories";
import { getIcon } from "@/lib/icons";
import { Category, CategoryKind } from "@/lib/types";

export default function CategoriesManager() {
  const { expenseCategories, incomeCategories, loading, refresh } =
    useCategories();
  const [tab, setTab] = useState<CategoryKind>("expense");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  function openAdd() {
    setEditingCategory(null);
    setModalOpen(true);
  }
  function openEdit(cat: Category) {
    setEditingCategory(cat);
    setModalOpen(true);
  }
  function closeModal() {
    setModalOpen(false);
    setEditingCategory(null);
  }

  const list = tab === "expense" ? expenseCategories : incomeCategories;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
      className="bg-white dark:bg-dark-surface rounded-xl3 p-6 shadow-soft mb-4"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-bold text-ink-900 dark:text-cream-100">
          Categories
        </h2>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={openAdd}
          className="flex items-center gap-1.5 text-xs font-semibold text-gold-600 hover:text-gold-700"
        >
          <FontAwesomeIcon icon={faPlus} className="text-[10px]" />
          Add
        </motion.button>
      </div>

      <div className="flex bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl p-1 mb-4 max-w-xs">
        <button
          onClick={() => setTab("expense")}
          className={`flex-1 text-xs font-semibold py-2 rounded-lg transition-colors ${
            tab === "expense"
              ? "bg-white dark:bg-dark-surface shadow-soft text-coral-500"
              : "text-ink-300 dark:text-dark-textFaint"
          }`}
        >
          Expense
        </button>
        <button
          onClick={() => setTab("income")}
          className={`flex-1 text-xs font-semibold py-2 rounded-lg transition-colors ${
            tab === "income"
              ? "bg-white dark:bg-dark-surface shadow-soft text-mint-500"
              : "text-ink-300 dark:text-dark-textFaint"
          }`}
        >
          Income
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-ink-300 dark:text-dark-textFaint text-center py-6">
          Loading...
        </p>
      ) : list.length === 0 ? (
        <p className="text-sm text-ink-300 dark:text-dark-textFaint text-center py-6">
          No {tab} categories yet — add one to start organizing.
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {list.map((c) => (
            <button
              key={c.id}
              onClick={() => openEdit(c)}
              className="flex items-center gap-2 bg-cream-100 dark:bg-dark-surfaceAlt rounded-full pl-1.5 pr-3.5 py-1.5 hover:bg-cream-200 dark:hover:bg-dark-border transition-colors"
            >
              <span
                className="w-6 h-6 rounded-full flex items-center justify-center text-white shrink-0"
                style={{ backgroundColor: c.color }}
              >
                <FontAwesomeIcon
                  icon={getIcon(c.icon)}
                  className="text-[10px]"
                />
              </span>
              <span className="text-xs font-semibold text-ink-700 dark:text-cream-200">
                {c.name}
              </span>
            </button>
          ))}
        </div>
      )}

      <AddCategoryModal
        open={modalOpen}
        category={editingCategory}
        initialKind={tab}
        onClose={closeModal}
        onSaved={refresh}
        onDeleted={refresh}
      />
    </motion.div>
  );
}
