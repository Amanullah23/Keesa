export type CategoryKind = "expense" | "income";

export type Category = {
  id: string;
  name: string;
  icon: string;
  color: string;
  kind: CategoryKind;
};

export type ExpenseStatus = "successful" | "pending" | "failed";
export type TransactionType = "expense" | "income";

export type Expense = {
  id: string;
  title: string;
  amount: number; // negative for expenses, positive for income
  status: ExpenseStatus;
  occurred_at: string; // ISO date
  type: TransactionType;
  note?: string | null;
  category: Category | null;
};

export type Card = {
  id: string;
  label: string;
  holder_name: string;
  last4: string;
  balance: number;
  gradient_from: string;
  gradient_to: string;
};

export type WeeklySpendPoint = {
  day: string; // Mo, Tu, We...
  total: number;
};
export type LoanDirection = "payable" | "receivable";
// payable    = you borrowed from this person (you owe them)
// receivable = you lent to this person (they owe you)

export type Contact = {
  id: string;
  name: string;
  phone?: string | null;
  notes?: string | null;
  created_at: string;
};

export type Loan = {
  id: string;
  person_name: string;
  contact_id?: string | null;
  direction: LoanDirection;
  amount: number; // always positive
  note?: string | null;
  occurred_at: string;
  is_settled: boolean;
  settled_at?: string | null;
};

export type ItemDirection = "borrowed" | "lent";
// borrowed = they lent it to you (it's theirs, you're holding it)
// lent     = you lent it to them (it's yours, they're holding it)

export type BorrowedItem = {
  id: string;
  person_name: string;
  contact_id?: string | null;
  direction: ItemDirection;
  item_name: string;
  quantity?: string | null;
  note?: string | null;
  occurred_at: string;
  is_returned: boolean;
  returned_at?: string | null;
};

export type NoteType = "diary" | "story" | "note" | "reminder";

export type Note = {
  id: string;
  title: string;
  content: string;
  type: NoteType;
  occurred_at: string;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
};
