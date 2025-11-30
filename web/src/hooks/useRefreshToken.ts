import { useMutation } from '@tanstack/react-query';
import { API_URL } from '../config';
import { useAuth } from '../contexts/AuthContext';

interface RefreshTokenRequest {
  userId: string;
  refreshToken: string;
}

interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
}

export function useRefreshToken() {
  const { login, user, logout } = useAuth();

  return useMutation({
    mutationFn: async (request: RefreshTokenRequest) => {
      const response = await fetch(`${API_URL}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        throw new Error('Token refresh failed');
      }

      return response.json() as Promise<RefreshTokenResponse>;
    },
    onSuccess: (data) => {
      if (user) {
        login(data.accessToken, data.refreshToken, user);
      }
    },
    onError: () => {
      logout();
      window.location.href = '/login';
    },
  });
}
