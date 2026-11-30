import type { AssetHistory, Budget, Category, Transaction, User } from '../types';
import { api } from './api';

export interface AppDataPayload {
  user: User;
  categories: Category[];
  incomes: Transaction[];
  expenses: Transaction[];
  budgets: Budget[];
  assetHistory: AssetHistory[];
  // AI chat/insights remain mock-fed; excluded from backend loading for now.
}

/**
 * The list endpoints currently return raw JPA entities (Income/Expense)
 * rather than TransactionResponse DTOs. These converters normalize them to
 * the frontend Transaction shape. (Sign convention: income positive,
 * expense negative — matching TransactionResponse.)
 */
type NameFor = (categoryId: string) => string;

const statusForDate = (date: string | null | undefined): 'Completed' | 'Pending' => {
  if (!date) return 'Completed';
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? 'Completed'
    : parsed.getTime() > Date.now()
      ? 'Pending'
      : 'Completed';
};

export const convertRawIncome = (raw: Record<string, unknown>, nameFor: NameFor): Transaction => ({
  id: String(raw.id),
  source: String(raw.title ?? 'Income'),
  date: String(raw.date ?? '').slice(0, 10),
  category: nameFor(String(raw.categoryId ?? '')),
  type: raw.note && String(raw.note).trim() ? String(raw.note) : 'Automated',
  amount: Number(raw.amount ?? 0),
  status: statusForDate(raw.date as string),
});

export const convertRawExpense = (raw: Record<string, unknown>, nameFor: NameFor): Transaction => ({
  id: String(raw.id),
  source: String(raw.title ?? 'Expense'),
  date: String(raw.date ?? '').slice(0, 10),
  category: nameFor(String(raw.categoryId ?? '')),
  type: raw.note && String(raw.note).trim() ? String(raw.note) : 'General',
  amount: -Math.abs(Number(raw.amount ?? 0)),
  status: statusForDate(raw.date as string),
});

const currentMonthParams = () => {
  const now = new Date();
  return { month: now.getMonth() + 1, year: now.getFullYear() }; // backend expects 1-12
};

/**
 * Loads every backend-backed slice of app data for the authenticated user:
 * categories (needed to resolve names), incomes, expenses, budgets and the
 * derived asset history.
 */
export const fetchAppData = async (user: User): Promise<AppDataPayload | null> => {
  const { month, year } = currentMonthParams();

  try {
    const categories = await api<Category[]>(`/category/user/${user.id}`);
    const nameFor: NameFor = (categoryId) =>
      categories.find((c) => c.id === categoryId)?.name ?? 'Uncategorized';

    const [rawIncomes, rawExpenses, budgets, assetHistory] = await Promise.all([
      api<Record<string, unknown>[]>(`/income/${user.id}`),
      api<Record<string, unknown>[]>(`/expense/${user.id}?month=${month}&year=${year}`),
      api<Budget[]>(`/budget/${user.id}`),
      api<AssetHistory[]>(`/assets/history/${user.id}`),
    ]);

    return {
      user,
      categories,
      incomes: rawIncomes.map((raw) => convertRawIncome(raw, nameFor)),
      expenses: rawExpenses.map((raw) => convertRawExpense(raw, nameFor)),
      budgets,
      assetHistory,
    };
  } catch (error) {
    console.error('Error loading initial app data', error);
    return null;
  }
};

export interface RefreshedTransactions {
  incomes: Transaction[];
  expenses: Transaction[];
  budgets: Budget[];
}

/**
 * Re-fetches transactions + budgets after a mutation, converting raw
 * entities with the caller's category-name resolver (App state).
 */
export const refreshTransactions = async (
  user: User,
  nameFor: NameFor,
): Promise<RefreshedTransactions | null> => {
  const { month, year } = currentMonthParams();

  try {
    const [rawIncomes, rawExpenses, budgets] = await Promise.all([
      api<Record<string, unknown>[]>(`/income/${user.id}`),
      api<Record<string, unknown>[]>(`/expense/${user.id}?month=${month}&year=${year}`),
      api<Budget[]>(`/budget/${user.id}`),
    ]);

    return {
      incomes: rawIncomes.map((raw) => convertRawIncome(raw, nameFor)),
      expenses: rawExpenses.map((raw) => convertRawExpense(raw, nameFor)),
      budgets,
    };
  } catch (error) {
    console.error('Failed to refresh transactions', error);
    return null;
  }
};
