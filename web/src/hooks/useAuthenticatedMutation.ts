import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { API_URL } from '../config';
import { useAuth } from '../contexts/AuthContext';
import { useRefreshToken } from './useRefreshToken';

interface MutationOptions {
  endpoint: string;
  body?: unknown;
  method?: string;
  headers?: Record<string, string>;
}

export function useAuthenticatedMutation<
  TData,
  TVariables extends MutationOptions
>(options?: Omit<UseMutationOptions<TData, Error, TVariables>, 'mutationFn'>) {
  const { accessToken, refreshToken, user } = useAuth();
  const refreshTokenMutation = useRefreshToken();

  return useMutation<TData, Error, TVariables>({
    mutationFn: async (variables: TVariables) => {
      const { endpoint, body, ...fetchOptions } = variables;

      const makeRequest = async (token: string | null) => {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          ...(fetchOptions.headers || {}),
        };

        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(`${API_URL}${endpoint}`, {
          ...fetchOptions,
          headers,
          body: body ? JSON.stringify(body) : undefined,
        });

        if (response.status === 401 && refreshToken && user) {
          const newTokens = await refreshTokenMutation.mutateAsync({
            userId: user.userId,
            refreshToken,
          });

          headers['Authorization'] = `Bearer ${newTokens.accessToken}`;
          const retryResponse = await fetch(`${API_URL}${endpoint}`, {
            ...fetchOptions,
            headers,
            body: body ? JSON.stringify(body) : undefined,
          });

          if (!retryResponse.ok) {
            throw new Error(`API error: ${retryResponse.status}`);
          }

          return retryResponse.json();
        }

        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }

        return response.json();
      };

      return makeRequest(accessToken);
    },
    ...options,
  });
}
