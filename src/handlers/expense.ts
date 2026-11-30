import type { Budget, NewTransactionPayload, Transaction } from '../types';
import { api } from './api';

/**
 * Creates an expense record. `payload.categoryId` must come from the
 * categories loaded via handlers/category.ts (the backend stores a
 * categoryId, not a name).
 */
export const addExpense = (payload: NewTransactionPayload): Promise<Transaction> => {
  return api<Transaction>('/expense', { method: 'POST', body: payload });
};

export const deleteExpense = (userId: string, expenseId: string): Promise<void> => {
  return api<void>(`/expense/${expenseId}/user/${userId}`, { method: 'DELETE' });
};

/**
 * Local optimistic helper: derives budget note/status updates after an
 * expense change, matching the BudgetResponse rules used by the backend
 * (>= 85% used => At Risk, over limit => note "Limit exceeded!").
 * The authoritative state comes from the next /budget fetch.
 */
export const adjustBudgetsForExpense = (
  budgets: Budget[],
  expense: { category: string; amount: number },
): Budget[] => {
  const positiveAmt = Math.abs(expense.amount);

  return budgets.map((b) => {
    if (b.category.toLowerCase() === expense.category.toLowerCase()) {
      const updatedSpent = b.spent + positiveAmt;
      const status =
        updatedSpent >= b.limit ? 'Completed' : updatedSpent / b.limit >= 0.85 ? 'At Risk' : b.onTrackStatus;
      const note =
        updatedSpent >= b.limit
          ? 'Limit exceeded! Minimize outgoings'
          : `Only $${Math.max(0, b.limit - updatedSpent).toFixed(2)} remaining`;

      return { ...b, spent: updatedSpent, onTrackStatus: status, note };
    }
    return b;
  });
};
