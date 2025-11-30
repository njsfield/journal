import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import { API_URL } from '../config';
import { useAuth } from '../contexts/AuthContext';
import { useRefreshToken } from './useRefreshToken';

interface FetchOptions extends RequestInit {
  endpoint: string;
}

export function useAuthenticatedQuery<T>(
  queryKey: unknown[],
  endpoint: string,
  options?: Omit<UseQueryOptions<T>, 'queryKey' | 'queryFn'>
) {
  const { accessToken, refreshToken, user } = useAuth();
  const refreshTokenMutation = useRefreshToken();

  return useQuery<T>({
    queryKey,
    queryFn: async () => {
      const makeRequest = async (token: string | null) => {
        const headers: HeadersInit = {
          'Content-Type': 'application/json',
        };

        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(`${API_URL}${endpoint}`, { headers });

        if (response.status === 401 && refreshToken && user) {
          const newTokens = await refreshTokenMutation.mutateAsync({
            userId: user.userId,
            refreshToken,
          });

          headers['Authorization'] = `Bearer ${newTokens.accessToken}`;
          const retryResponse = await fetch(`${API_URL}${endpoint}`, { headers });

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
    enabled: !!accessToken,
    ...options,
  });
}
