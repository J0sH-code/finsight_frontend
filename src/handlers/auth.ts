import type { LoginPayload, SignUpPayload, User } from '../types';
import { api, clearToken, getToken } from './api';

/**
 * Restores the session on app boot. Returns the user when a valid token
 * exists, otherwise null (and clears any stale token).
 */
export const getAuthenticatedUser = async (): Promise<User | null> => {
  if (!getToken()) {
    return null;
  }

  try {
    return await api<User>('/auth/me');
  } catch {
    clearToken();
    return null;
  }
};

interface AuthEnvelopeResult {
  user: User;
  token: string;
}

/**
 * Shared flow for login/signup: the backend envelope's token is stored by
 * the api helper; this returns the user record for app state.
 */
const authenticate = async (
  path: string,
  payload: LoginPayload | SignUpPayload,
): Promise<AuthEnvelopeResult> => {
  const user = await api<User>(path, { method: 'POST', body: payload });

  if (!getToken()) {
    throw new Error('Authentication succeeded but no token was returned');
  }
  return { user, token: getToken()! };
};

export const loginUser = (payload: LoginPayload) =>
  authenticate('/auth/login', payload);

export const signUpUser = (payload: SignUpPayload) =>
  authenticate('/auth/signup', payload);

export const logoutUser = () => {
  clearToken();
};
