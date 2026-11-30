export interface Category {
  id: string;
  name: string;
  icon: string | null;
  isDefault: boolean;
  userId: string | null;
  createdAt: string;
  updatedAt: string | null;
}

/**
 * Matches backend TransactionResponse:
 * amount is positive for income, negative for expenses.
 */
export interface Transaction {
  id: string;
  source: string; // title on the backend record (merchant / income source)
  date: string; // "yyyy-MM-dd"
  category: string; // category NAME resolved from categoryId
  type: string; // note on the backend record
  amount: number; // positive = income, negative = expense
  status: 'Completed' | 'Pending';
}

/**
 * Matches backend UserResponse.
 */
export interface User {
  id: string;
  username: string;
  email: string;
}

/**
 * Matches backend BudgetResponse (computed values come from the server).
 */
export interface Budget {
  id: string;
  name: string;
  limit: number;
  spent: number;
  category: string; // category NAME
  alertThreshold: number; // percentage (e.g. 80)
  isRecurring: boolean;
  onTrackStatus: 'On Track' | 'At Risk' | 'Growing' | 'Completed';
  note: string;
}

/**
 * Matches backend AssetHistoryResponse (derived from the ledger).
 */
export interface AssetHistory {
  month: string; // "yyyy-MM"
  netWorth: number;
  savings: number;
  investments: number;
  debt: number;
}

// ---------------------------------------------------------------------------
// AI chat / insights: mock-fed placeholders. Backend routes are intentionally
// out of scope for now; these types keep the existing UI components working.
// ---------------------------------------------------------------------------

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export interface PotentialSaving {
  id: string;
  title: string;
  description: string;
  impactValue: string;
  actionText: string;
}

export interface BudgetOptimization {
  id: string;
  title: string;
  recommendedChange: string;
  trend: 'up' | 'down';
}

export type TabId = 'dashboard' | 'income' | 'expenses' | 'budgets' | 'assets' | 'insights';

// ---------------------------------------------------------------------------
// Request payloads (must mirror the backend payload DTOs)
// ---------------------------------------------------------------------------

/** Backend NewIncomePayload / NewExpensePayload */
export interface NewTransactionPayload {
  amount: number; // positive number
  title: string;
  note?: string | null;
  userId: string;
  date: string; // "yyyy-MM-dd"
  categoryId: string;
}

/** Backend NewBudgetPayload */
export interface NewBudgetPayload {
  userId: string;
  amount: number; // the total monthly limit for this category
  comment?: string | null;
  categoryId: string;
  year: number;
  month: number; // 1-12
}

/** Backend NewCategoryPayload */
export interface NewCategoryPayload {
  name: string;
  icon?: string | null;
  userId: string;
}

/** Backend SignUpPayload */
export interface SignUpPayload {
  username: string;
  password: string;
  email: string;
}

/** Backend LoginPayload */
export interface LoginPayload {
  usernameOrEmail: string;
  password: string;
}
