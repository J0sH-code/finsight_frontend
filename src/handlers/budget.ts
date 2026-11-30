import type { Budget, NewBudgetPayload } from '../types';
import { api } from './api';

/**
 * Creates (or updates, if one already exists for that category/month) the
 * monthly budget for a category. Returns the display Budget computed by the
 * backend (limit/spent/status/note).
 */
export const createBudget = (payload: NewBudgetPayload): Promise<Budget> => {
  return api<Budget>('/budget/new', { method: 'POST', body: payload });
};

export const deleteBudget = (userId: string, budgetId: string): Promise<void> => {
  return api<void>(`/budget/${budgetId}/user/${userId}`, { method: 'DELETE' });
};
