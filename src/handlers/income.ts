import type { NewTransactionPayload, Transaction } from '../types';
import { api } from './api';

/**
 * Creates an income record. `payload.categoryId` must come from the
 * categories loaded via handlers/category.ts (the backend stores a
 * categoryId, not a name).
 */
export const addIncome = (payload: NewTransactionPayload): Promise<Transaction> => {
  return api<Transaction>('/income', { method: 'POST', body: payload });
};

/**
 * The backend list endpoint returns raw entities in the current
 * implementation. Convert them to the frontend Transaction shape here
 * (categoryId -> name resolution happens in data.ts / App.tsx via the
 * loaded categories map).
 */
export const deleteIncome = (userId: string, incomeId: string): Promise<void> => {
  return api<void>(`/income/${incomeId}/user/${userId}`, { method: 'DELETE' });
};
