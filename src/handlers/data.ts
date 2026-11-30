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
    const [categories, incomes, expenses, budgets, assetHistory] = await Promise.all([
      api<Category[]>(`/category/user/${user.id}`),
      api<Transaction[]>(`/income/${user.id}`),
      api<Transaction[]>(`/expense/${user.id}?month=${month}&year=${year}`),
      api<Budget[]>(`/budget/${user.id}`),
      api<AssetHistory[]>(`/assets/history/${user.id}`),
    ]);

    return {
      user,
      categories,
      incomes,
      expenses,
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
 * Re-fetches transactions + budgets after a mutation.
 */
export const refreshTransactions = async (
  user: User,
): Promise<RefreshedTransactions | null> => {
  const { month, year } = currentMonthParams();

  try {
    const [incomes, expenses, budgets] = await Promise.all([
      api<Transaction[]>(`/income/${user.id}`),
      api<Transaction[]>(`/expense/${user.id}?month=${month}&year=${year}`),
      api<Budget[]>(`/budget/${user.id}`),
    ]);

    return {
      incomes,
      expenses,
      budgets,
    };
  } catch (error) {
    console.error('Failed to refresh transactions', error);
    return null;
  }
};
