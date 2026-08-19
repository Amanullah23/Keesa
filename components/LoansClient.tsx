"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowUp,
  faArrowDown,
  faHandshake,
  faCheck,
  faRotateLeft,
  faPen,
  faTrash,
  faBoxOpen,
} from "@fortawesome/free-solid-svg-icons";
import Sidebar from "@/components/Sidebar";
import MobileNav from "@/components/MobileNav";
import AddLoanModal from "@/components/AddLoanModal";
import AddItemModal from "@/components/AddItemModal";
import AddContactModal from "@/components/AddContactModal";
import PeoplePanel from "@/components/PeoplePanel";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency } from "@/lib/format";
import { BorrowedItem, Contact, Loan } from "@/lib/types";

type RecordType = "money" | "items";

export default function LoansClient() {
  const [recordType, setRecordType] = useState<RecordType>("money");

  const [loans, setLoans] = useState<Loan[]>([]);
  const [items, setItems] = useState<BorrowedItem[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [itemsLoading, setItemsLoading] = useState(true);
  const [contactsLoading, setContactsLoading] = useState(true);

  const [selectedContactId, setSelectedContactId] = useState<string | null>(
    null,
  );

  const [loanModalOpen, setLoanModalOpen] = useState(false);
  const [editingLoan, setEditingLoan] = useState<Loan | null>(null);
  const [deletingLoanId, setDeletingLoanId] = useState<string | null>(null);

  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<BorrowedItem | null>(null);
  const [deletingItemId, setDeletingItemId] = useState<string | null>(null);

  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);

  async function loadLoans() {
    setLoading(true);
    const supabase = createClient();
    const { data } = await supabase
      .from("loans")
      .select(
        "id, person_name, contact_id, direction, amount, note, occurred_at, is_settled, settled_at",
      )
      .order("is_settled", { ascending: true })
      .order("occurred_at", { ascending: false });
    setLoans((data ?? []) as Loan[]);
    setLoading(false);
  }

  async function loadItems() {
    setItemsLoading(true);
    const supabase = createClient();
    const { data } = await supabase
      .from("item_loans")
      .select(
        "id, person_name, contact_id, direction, item_name, quantity, note, occurred_at, is_returned, returned_at",
      )
      .order("is_returned", { ascending: true })
      .order("occurred_at", { ascending: false });
    setItems((data ?? []) as BorrowedItem[]);
    setItemsLoading(false);
  }

  async function loadContacts() {
    setContactsLoading(true);
    const supabase = createClient();
    const { data } = await supabase
      .from("contacts")
      .select("id, name, phone, notes, created_at")
      .order("name", { ascending: true });
    setContacts((data ?? []) as Contact[]);
    setContactsLoading(false);
  }

  useEffect(() => {
    loadLoans();
    loadItems();
    loadContacts();
  }, []);

  function openAddLoanModal() {
    setEditingLoan(null);
    setLoanModalOpen(true);
  }
  function openEditLoanModal(loan: Loan) {
    setEditingLoan(loan);
    setLoanModalOpen(true);
  }
  function closeLoanModal() {
    setLoanModalOpen(false);
    setEditingLoan(null);
  }

  function openAddItemModal() {
    setEditingItem(null);
    setItemModalOpen(true);
  }
  function openEditItemModal(item: BorrowedItem) {
    setEditingItem(item);
    setItemModalOpen(true);
  }
  function closeItemModal() {
    setItemModalOpen(false);
    setEditingItem(null);
  }

  function openAddContactModal() {
    setEditingContact(null);
    setContactModalOpen(true);
  }
  function openEditContactModal(contact: Contact) {
    setEditingContact(contact);
    setContactModalOpen(true);
  }
  function closeContactModal() {
    setContactModalOpen(false);
    setEditingContact(null);
  }

  function handleContactDeleted() {
    if (editingContact && selectedContactId === editingContact.id) {
      setSelectedContactId(null);
    }
    loadContacts();
    loadLoans();
    loadItems();
  }

  async function toggleSettled(loan: Loan) {
    const supabase = createClient();
    const nextSettled = !loan.is_settled;
    await supabase
      .from("loans")
      .update({
        is_settled: nextSettled,
        settled_at: nextSettled ? new Date().toISOString().slice(0, 10) : null,
      })
      .eq("id", loan.id);
    loadLoans();
  }

  async function quickDeleteLoan(loan: Loan) {
    if (deletingLoanId === loan.id) {
      const supabase = createClient();
      await supabase.from("loans").delete().eq("id", loan.id);
      setDeletingLoanId(null);
      loadLoans();
    } else {
      setDeletingLoanId(loan.id);
      setTimeout(
        () => setDeletingLoanId((cur) => (cur === loan.id ? null : cur)),
        3000,
      );
    }
  }

  async function toggleReturned(item: BorrowedItem) {
    const supabase = createClient();
    const nextReturned = !item.is_returned;
    await supabase
      .from("item_loans")
      .update({
        is_returned: nextReturned,
        returned_at: nextReturned
          ? new Date().toISOString().slice(0, 10)
          : null,
      })
      .eq("id", item.id);
    loadItems();
  }

  async function quickDeleteItem(item: BorrowedItem) {
    if (deletingItemId === item.id) {
      const supabase = createClient();
      await supabase.from("item_loans").delete().eq("id", item.id);
      setDeletingItemId(null);
      loadItems();
    } else {
      setDeletingItemId(item.id);
      setTimeout(
        () => setDeletingItemId((cur) => (cur === item.id ? null : cur)),
        3000,
      );
    }
  }

  const { totalPayable, totalReceivable, net, outstandingLoans, settledLoans } =
    useMemo(() => {
      const scoped = selectedContactId
        ? loans.filter((l) => l.contact_id === selectedContactId)
        : loans;
      const outstandingLoans = scoped.filter((l) => !l.is_settled);
      const settledLoans = scoped.filter((l) => l.is_settled);
      const totalPayable = outstandingLoans
        .filter((l) => l.direction === "payable")
        .reduce((s, l) => s + l.amount, 0);
      const totalReceivable = outstandingLoans
        .filter((l) => l.direction === "receivable")
        .reduce((s, l) => s + l.amount, 0);
      return {
        totalPayable,
        totalReceivable,
        net: totalReceivable - totalPayable,
        outstandingLoans,
        settledLoans,
      };
    }, [loans, selectedContactId]);

  const { holdingCount, outCount, outstandingItems, returnedItems } =
    useMemo(() => {
      const scoped = selectedContactId
        ? items.filter((it) => it.contact_id === selectedContactId)
        : items;
      const outstandingItems = scoped.filter((it) => !it.is_returned);
      const returnedItems = scoped.filter((it) => it.is_returned);
      const holdingCount = outstandingItems.filter(
        (it) => it.direction === "borrowed",
      ).length;
      const outCount = outstandingItems.filter(
        (it) => it.direction === "lent",
      ).length;
      return { holdingCount, outCount, outstandingItems, returnedItems };
    }, [items, selectedContactId]);

  const selectedContactName = contacts.find(
    (c) => c.id === selectedContactId,
  )?.name;

  const RECORD_TABS: { key: RecordType; label: string }[] = [
    { key: "money", label: "Money" },
    { key: "items", label: "Items" },
  ];

  return (
    <div className="min-h-screen flex">
      <Sidebar />

      <main className="flex-1 px-4 sm:px-6 py-6 pb-24 md:pb-6 min-w-0">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between mb-4"
          >
            <div>
              <h1 className="font-display text-xl font-bold text-ink-900 dark:text-cream-100">
                Loans
              </h1>
              <p className="text-xs text-ink-300 dark:text-dark-textFaint">
                {selectedContactName
                  ? `Showing records with ${selectedContactName}`
                  : "Money and items you owe, or are owed"}
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={
                recordType === "money" ? openAddLoanModal : openAddItemModal
              }
              className="bg-gold-500 hover:bg-gold-600 text-white text-sm font-semibold px-5 py-3 rounded-2xl shadow-glow transition-colors"
            >
              {recordType === "money" ? "+ Add Loan" : "+ Add Item"}
            </motion.button>
          </motion.div>

          {/* money / items tabs */}
          <div className="flex bg-white dark:bg-dark-surface rounded-2xl p-1 mb-6 shadow-soft max-w-xs">
            {RECORD_TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setRecordType(tab.key)}
                className={`flex-1 text-sm font-semibold py-2 rounded-xl transition-colors ${
                  recordType === tab.key
                    ? "bg-gold-500 text-white shadow-glow"
                    : "text-ink-500 dark:text-dark-textMuted hover:bg-cream-100 dark:hover:bg-dark-surfaceAlt"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col lg:flex-row gap-6">
            {/* main column */}
            <div className="flex-1 min-w-0">
              {recordType === "money" ? (
                <>
                  {/* money summary cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                    <motion.div
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white dark:bg-dark-surface rounded-xl3 p-4 shadow-soft"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="w-6 h-6 rounded-full bg-coral-500 flex items-center justify-center text-white">
                          <FontAwesomeIcon
                            icon={faArrowUp}
                            className="text-[10px] rotate-45"
                          />
                        </span>
                        <p className="text-[11px] text-ink-300 dark:text-dark-textFaint font-medium">
                          You Owe
                        </p>
                      </div>
                      <p className="font-display text-lg font-bold text-coral-500">
                        {formatCurrency(totalPayable)}
                      </p>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.05 }}
                      className="bg-white dark:bg-dark-surface rounded-xl3 p-4 shadow-soft"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="w-6 h-6 rounded-full bg-mint-500 flex items-center justify-center text-white">
                          <FontAwesomeIcon
                            icon={faArrowDown}
                            className="text-[10px] -rotate-45"
                          />
                        </span>
                        <p className="text-[11px] text-ink-300 dark:text-dark-textFaint font-medium">
                          Owed to You
                        </p>
                      </div>
                      <p className="font-display text-lg font-bold text-mint-500">
                        {formatCurrency(totalReceivable)}
                      </p>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                      className="bg-white dark:bg-dark-surface rounded-xl3 p-4 shadow-soft"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="w-6 h-6 rounded-full bg-violet-500 flex items-center justify-center text-white">
                          <FontAwesomeIcon
                            icon={faHandshake}
                            className="text-[10px]"
                          />
                        </span>
                        <p className="text-[11px] text-ink-300 dark:text-dark-textFaint font-medium">
                          Net
                        </p>
                      </div>
                      <p
                        className={`font-display text-lg font-bold ${net >= 0 ? "text-mint-500" : "text-coral-500"}`}
                      >
                        {formatCurrency(net)}
                      </p>
                    </motion.div>
                  </div>

                  {/* outstanding loans */}
                  <div className="bg-white dark:bg-dark-surface rounded-xl3 p-5 shadow-soft mb-4">
                    <h3 className="text-sm font-bold text-ink-900 dark:text-cream-100 mb-4">
                      Outstanding
                    </h3>

                    {loading ? (
                      <p className="text-sm text-ink-300 dark:text-dark-textFaint text-center py-8">
                        Loading...
                      </p>
                    ) : outstandingLoans.length === 0 ? (
                      <p className="text-sm text-ink-300 dark:text-dark-textFaint text-center py-8">
                        {selectedContactName
                          ? `No outstanding loans with ${selectedContactName}.`
                          : "Nothing outstanding — add a loan to start tracking."}
                      </p>
                    ) : (
                      <div className="divide-y divide-cream-200 dark:divide-dark-border">
                        {outstandingLoans.map((l, i) => (
                          <motion.div
                            key={l.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              delay: Math.min(i * 0.03, 0.3),
                              duration: 0.3,
                            }}
                            className="flex items-center gap-3 py-3"
                          >
                            <span
                              className={`w-9 h-9 rounded-full flex items-center justify-center text-white shrink-0 ${
                                l.direction === "payable"
                                  ? "bg-coral-500"
                                  : "bg-mint-500"
                              }`}
                            >
                              <FontAwesomeIcon
                                icon={
                                  l.direction === "payable"
                                    ? faArrowUp
                                    : faArrowDown
                                }
                                className={`text-xs ${l.direction === "payable" ? "rotate-45" : "-rotate-45"}`}
                              />
                            </span>
                            <button
                              onClick={() => openEditLoanModal(l)}
                              className="flex-1 min-w-0 text-left"
                            >
                              <p className="text-sm font-semibold text-ink-900 dark:text-cream-100 truncate hover:underline">
                                {l.person_name}
                              </p>
                              <p className="text-[11px] text-ink-300 dark:text-dark-textFaint">
                                {l.direction === "payable"
                                  ? "You borrowed"
                                  : "You lent"}{" "}
                                ·{" "}
                                {new Date(l.occurred_at).toLocaleDateString(
                                  "en-GB",
                                  {
                                    day: "2-digit",
                                    month: "2-digit",
                                    year: "numeric",
                                  },
                                )}
                                {l.note ? ` · ${l.note}` : ""}
                              </p>
                            </button>
                            <span
                              className={`text-sm font-bold shrink-0 ${
                                l.direction === "payable"
                                  ? "text-coral-500"
                                  : "text-mint-500"
                              }`}
                            >
                              {formatCurrency(l.amount)}
                            </span>
                            <button
                              onClick={() => openEditLoanModal(l)}
                              aria-label="Edit loan"
                              className="w-7 h-7 rounded-lg flex items-center justify-center text-ink-300 dark:text-dark-textFaint hover:bg-cream-100 dark:hover:bg-dark-surfaceAlt hover:text-ink-700 dark:hover:text-cream-100 shrink-0 transition-colors"
                            >
                              <FontAwesomeIcon
                                icon={faPen}
                                className="text-[11px]"
                              />
                            </button>
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => quickDeleteLoan(l)}
                              aria-label="Delete loan"
                              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                deletingLoanId === l.id
                                  ? "bg-coral-500 text-white"
                                  : "text-ink-300 dark:text-dark-textFaint hover:bg-coral-500/10 hover:text-coral-500"
                              }`}
                              title={
                                deletingLoanId === l.id
                                  ? "Click again to confirm"
                                  : "Delete"
                              }
                            >
                              <FontAwesomeIcon
                                icon={faTrash}
                                className="text-[11px]"
                              />
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => toggleSettled(l)}
                              className="ml-1 flex items-center gap-1 text-[11px] font-semibold text-mint-500 bg-mint-500/10 px-2.5 py-1.5 rounded-lg shrink-0"
                            >
                              <FontAwesomeIcon
                                icon={faCheck}
                                className="text-[10px]"
                              />
                              Settle
                            </motion.button>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* settled loans */}
                  {settledLoans.length > 0 && (
                    <div className="bg-white dark:bg-dark-surface rounded-xl3 p-5 shadow-soft">
                      <h3 className="text-sm font-bold text-ink-500 dark:text-dark-textMuted mb-4">
                        Settled
                      </h3>
                      <div className="divide-y divide-cream-200 dark:divide-dark-border">
                        {settledLoans.map((l) => (
                          <div
                            key={l.id}
                            className="flex items-center gap-3 py-3 opacity-60"
                          >
                            <span className="w-9 h-9 rounded-full flex items-center justify-center bg-ink-300 dark:bg-dark-surfaceAlt text-white shrink-0">
                              <FontAwesomeIcon
                                icon={faCheck}
                                className="text-xs"
                              />
                            </span>
                            <button
                              onClick={() => openEditLoanModal(l)}
                              className="flex-1 min-w-0 text-left"
                            >
                              <p className="text-sm font-semibold text-ink-900 dark:text-cream-100 truncate line-through hover:underline">
                                {l.person_name}
                              </p>
                              <p className="text-[11px] text-ink-300 dark:text-dark-textFaint">
                                Settled{" "}
                                {l.settled_at &&
                                  new Date(l.settled_at).toLocaleDateString(
                                    "en-GB",
                                    {
                                      day: "2-digit",
                                      month: "2-digit",
                                      year: "numeric",
                                    },
                                  )}
                              </p>
                            </button>
                            <span className="text-sm font-bold text-ink-500 dark:text-dark-textMuted shrink-0">
                              {formatCurrency(l.amount)}
                            </span>
                            <button
                              onClick={() => quickDeleteLoan(l)}
                              aria-label="Delete loan"
                              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                deletingLoanId === l.id
                                  ? "bg-coral-500 text-white"
                                  : "text-ink-300 dark:text-dark-textFaint hover:bg-coral-500/10 hover:text-coral-500"
                              }`}
                              title={
                                deletingLoanId === l.id
                                  ? "Click again to confirm"
                                  : "Delete"
                              }
                            >
                              <FontAwesomeIcon
                                icon={faTrash}
                                className="text-[11px]"
                              />
                            </button>
                            <button
                              onClick={() => toggleSettled(l)}
                              className="ml-1 flex items-center gap-1 text-[11px] font-semibold text-ink-500 dark:text-dark-textMuted bg-cream-100 dark:bg-dark-surfaceAlt px-2.5 py-1.5 rounded-lg shrink-0"
                            >
                              <FontAwesomeIcon
                                icon={faRotateLeft}
                                className="text-[10px]"
                              />
                              Reopen
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <>
                  {/* items summary cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                    <motion.div
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white dark:bg-dark-surface rounded-xl3 p-4 shadow-soft"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="w-6 h-6 rounded-full bg-coral-500 flex items-center justify-center text-white">
                          <FontAwesomeIcon
                            icon={faBoxOpen}
                            className="text-[10px]"
                          />
                        </span>
                        <p className="text-[11px] text-ink-300 dark:text-dark-textFaint font-medium">
                          You're Holding
                        </p>
                      </div>
                      <p className="font-display text-lg font-bold text-coral-500">
                        {holdingCount} item{holdingCount === 1 ? "" : "s"}
                      </p>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.05 }}
                      className="bg-white dark:bg-dark-surface rounded-xl3 p-4 shadow-soft"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="w-6 h-6 rounded-full bg-mint-500 flex items-center justify-center text-white">
                          <FontAwesomeIcon
                            icon={faBoxOpen}
                            className="text-[10px]"
                          />
                        </span>
                        <p className="text-[11px] text-ink-300 dark:text-dark-textFaint font-medium">
                          Out With Others
                        </p>
                      </div>
                      <p className="font-display text-lg font-bold text-mint-500">
                        {outCount} item{outCount === 1 ? "" : "s"}
                      </p>
                    </motion.div>
                  </div>

                  {/* outstanding items */}
                  <div className="bg-white dark:bg-dark-surface rounded-xl3 p-5 shadow-soft mb-4">
                    <h3 className="text-sm font-bold text-ink-900 dark:text-cream-100 mb-4">
                      Outstanding
                    </h3>

                    {itemsLoading ? (
                      <p className="text-sm text-ink-300 dark:text-dark-textFaint text-center py-8">
                        Loading...
                      </p>
                    ) : outstandingItems.length === 0 ? (
                      <p className="text-sm text-ink-300 dark:text-dark-textFaint text-center py-8">
                        {selectedContactName
                          ? `No outstanding items with ${selectedContactName}.`
                          : "Nothing outstanding — add an item to start tracking."}
                      </p>
                    ) : (
                      <div className="divide-y divide-cream-200 dark:divide-dark-border">
                        {outstandingItems.map((it, i) => (
                          <motion.div
                            key={it.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              delay: Math.min(i * 0.03, 0.3),
                              duration: 0.3,
                            }}
                            className="flex items-center gap-3 py-3"
                          >
                            <span
                              className={`w-9 h-9 rounded-full flex items-center justify-center text-white shrink-0 ${
                                it.direction === "borrowed"
                                  ? "bg-coral-500"
                                  : "bg-mint-500"
                              }`}
                            >
                              <FontAwesomeIcon
                                icon={faBoxOpen}
                                className="text-xs"
                              />
                            </span>
                            <button
                              onClick={() => openEditItemModal(it)}
                              className="flex-1 min-w-0 text-left"
                            >
                              <p className="text-sm font-semibold text-ink-900 dark:text-cream-100 truncate hover:underline">
                                {it.item_name}
                                {it.quantity ? ` (${it.quantity})` : ""}
                              </p>
                              <p className="text-[11px] text-ink-300 dark:text-dark-textFaint">
                                {it.direction === "borrowed"
                                  ? `From ${it.person_name}`
                                  : `To ${it.person_name}`}{" "}
                                ·{" "}
                                {new Date(it.occurred_at).toLocaleDateString(
                                  "en-GB",
                                  {
                                    day: "2-digit",
                                    month: "2-digit",
                                    year: "numeric",
                                  },
                                )}
                                {it.note ? ` · ${it.note}` : ""}
                              </p>
                            </button>
                            <button
                              onClick={() => openEditItemModal(it)}
                              aria-label="Edit item"
                              className="w-7 h-7 rounded-lg flex items-center justify-center text-ink-300 dark:text-dark-textFaint hover:bg-cream-100 dark:hover:bg-dark-surfaceAlt hover:text-ink-700 dark:hover:text-cream-100 shrink-0 transition-colors"
                            >
                              <FontAwesomeIcon
                                icon={faPen}
                                className="text-[11px]"
                              />
                            </button>
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => quickDeleteItem(it)}
                              aria-label="Delete item"
                              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                deletingItemId === it.id
                                  ? "bg-coral-500 text-white"
                                  : "text-ink-300 dark:text-dark-textFaint hover:bg-coral-500/10 hover:text-coral-500"
                              }`}
                              title={
                                deletingItemId === it.id
                                  ? "Click again to confirm"
                                  : "Delete"
                              }
                            >
                              <FontAwesomeIcon
                                icon={faTrash}
                                className="text-[11px]"
                              />
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => toggleReturned(it)}
                              className="ml-1 flex items-center gap-1 text-[11px] font-semibold text-mint-500 bg-mint-500/10 px-2.5 py-1.5 rounded-lg shrink-0"
                            >
                              <FontAwesomeIcon
                                icon={faCheck}
                                className="text-[10px]"
                              />
                              Returned
                            </motion.button>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* returned items */}
                  {returnedItems.length > 0 && (
                    <div className="bg-white dark:bg-dark-surface rounded-xl3 p-5 shadow-soft">
                      <h3 className="text-sm font-bold text-ink-500 dark:text-dark-textMuted mb-4">
                        Returned
                      </h3>
                      <div className="divide-y divide-cream-200 dark:divide-dark-border">
                        {returnedItems.map((it) => (
                          <div
                            key={it.id}
                            className="flex items-center gap-3 py-3 opacity-60"
                          >
                            <span className="w-9 h-9 rounded-full flex items-center justify-center bg-ink-300 dark:bg-dark-surfaceAlt text-white shrink-0">
                              <FontAwesomeIcon
                                icon={faCheck}
                                className="text-xs"
                              />
                            </span>
                            <button
                              onClick={() => openEditItemModal(it)}
                              className="flex-1 min-w-0 text-left"
                            >
                              <p className="text-sm font-semibold text-ink-900 dark:text-cream-100 truncate line-through hover:underline">
                                {it.item_name}
                                {it.quantity ? ` (${it.quantity})` : ""}
                              </p>
                              <p className="text-[11px] text-ink-300 dark:text-dark-textFaint">
                                {it.person_name} · Returned{" "}
                                {it.returned_at &&
                                  new Date(it.returned_at).toLocaleDateString(
                                    "en-GB",
                                    {
                                      day: "2-digit",
                                      month: "2-digit",
                                      year: "numeric",
                                    },
                                  )}
                              </p>
                            </button>
                            <button
                              onClick={() => quickDeleteItem(it)}
                              aria-label="Delete item"
                              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                deletingItemId === it.id
                                  ? "bg-coral-500 text-white"
                                  : "text-ink-300 dark:text-dark-textFaint hover:bg-coral-500/10 hover:text-coral-500"
                              }`}
                              title={
                                deletingItemId === it.id
                                  ? "Click again to confirm"
                                  : "Delete"
                              }
                            >
                              <FontAwesomeIcon
                                icon={faTrash}
                                className="text-[11px]"
                              />
                            </button>
                            <button
                              onClick={() => toggleReturned(it)}
                              className="ml-1 flex items-center gap-1 text-[11px] font-semibold text-ink-500 dark:text-dark-textMuted bg-cream-100 dark:bg-dark-surfaceAlt px-2.5 py-1.5 rounded-lg shrink-0"
                            >
                              <FontAwesomeIcon
                                icon={faRotateLeft}
                                className="text-[10px]"
                              />
                              Reopen
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* right column — people, shared between both tabs */}
            <PeoplePanel
              contacts={contacts}
              loading={contactsLoading}
              selectedId={selectedContactId}
              onSelect={setSelectedContactId}
              onEdit={openEditContactModal}
              onAddNew={openAddContactModal}
            />
          </div>
        </div>
      </main>

      <MobileNav
        onAddExpense={
          recordType === "money" ? openAddLoanModal : openAddItemModal
        }
      />

      <AddLoanModal
        open={loanModalOpen}
        loan={editingLoan}
        contacts={contacts}
        initialContactId={selectedContactId}
        onClose={closeLoanModal}
        onSaved={loadLoans}
        onDeleted={loadLoans}
        onAddPerson={() => {
          closeLoanModal();
          openAddContactModal();
        }}
      />

      <AddItemModal
        open={itemModalOpen}
        item={editingItem}
        contacts={contacts}
        initialContactId={selectedContactId}
        onClose={closeItemModal}
        onSaved={loadItems}
        onDeleted={loadItems}
        onAddPerson={() => {
          closeItemModal();
          openAddContactModal();
        }}
      />

      <AddContactModal
        open={contactModalOpen}
        contact={editingContact}
        onClose={closeContactModal}
        onSaved={loadContacts}
        onDeleted={handleContactDeleted}
      />
    </div>
  );
}
