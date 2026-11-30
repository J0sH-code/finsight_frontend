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

export const deleteIncome = (userId: string, incomeId: string): Promise<void> => {
  return api<void>(`/income/${incomeId}/user/${userId}`, { method: 'DELETE' });
};
