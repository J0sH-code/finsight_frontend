import type { Category, NewCategoryPayload } from '../types';
import { api } from './api';

/**
 * Lists the categories visible to a user (their own + shared defaults).
 * Required plumbing for expense/income/budget creation, which all take a
 * categoryId on the backend.
 */
export const fetchCategories = (userId: string): Promise<Category[]> => {
  return api<Category[]>(`/category/user/${userId}`);
};

export const createCategory = (payload: NewCategoryPayload): Promise<Category> => {
  return api<Category>('/category', { method: 'POST', body: payload });
};
