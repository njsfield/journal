import { API_URL } from '../config';

interface User {
  userId: string;
  email: string;
  name?: string;
}

interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
}

let isRefreshing = false;
let refreshPromise: Promise<RefreshTokenResponse> | null = null;

/**
 * Fetches data from an API endpoint with automatic token refresh on expiration.
 * If the access token is expired (401 with "JWT token has expired"), it will:
 * 1. Call the refresh token endpoint
 * 2. Update tokens in localStorage
 * 3. Retry the original request
 */
export async function authFetch(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const accessToken = localStorage.getItem('accessToken');
  const refreshToken = localStorage.getItem('refreshToken');
  const userStr = localStorage.getItem('user');

  if (!accessToken || !refreshToken || !userStr) {
    throw new Error('Not authenticated');
  }

  // Add Authorization header to the request
  const headers = new Headers(init?.headers);
  headers.set('Authorization', `Bearer ${JSON.parse(accessToken)}`);

  const requestInit: RequestInit = {
    ...init,
    headers,
  };

  // Make the initial request
  let response = await fetch(input, requestInit);

  // If we get a 401, check if it's due to token expiration
  if (response.status === 401) {
    const errorData = await response.json().catch(() => ({}));
    const errorMessage = errorData.message || '';

    if (errorMessage.includes('JWT token has expired')) {
      // If we're already refreshing, wait for that to complete
      if (isRefreshing && refreshPromise) {
        await refreshPromise;
      } else {
        // Start the refresh process
        isRefreshing = true;
        refreshPromise = refreshAccessToken(
          JSON.parse(userStr),
          JSON.parse(refreshToken)
        );

        try {
          const newTokens = await refreshPromise;

          // Update localStorage with new tokens
          localStorage.setItem(
            'accessToken',
            JSON.stringify(newTokens.accessToken)
          );
          localStorage.setItem(
            'refreshToken',
            JSON.stringify(newTokens.refreshToken)
          );

          // Trigger a storage event so AuthContext picks up the changes
          window.dispatchEvent(new Event('storage'));
        } catch (error) {
          // Refresh failed, logout and redirect
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');
          window.location.href = '/login';
          throw error;
        } finally {
          isRefreshing = false;
          refreshPromise = null;
        }
      }

      // Retry the original request with the new access token
      const newAccessToken = localStorage.getItem('accessToken');
      if (newAccessToken) {
        headers.set('Authorization', `Bearer ${JSON.parse(newAccessToken)}`);
        response = await fetch(input, {
          ...requestInit,
          headers,
        });
      }
    }
  }

  return response;
}

async function refreshAccessToken(
  user: User,
  refreshToken: string
): Promise<RefreshTokenResponse> {
  const response = await fetch(`${API_URL}/auth/refresh`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      userId: user.userId,
      refreshToken,
    }),
  });

  if (!response.ok) {
    throw new Error('Token refresh failed');
  }

  return response.json();
}
