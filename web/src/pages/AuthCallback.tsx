import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function AuthCallback() {
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const accessToken = searchParams.get('access_token');
    const refreshToken = searchParams.get('refresh_token');
    const error = searchParams.get('error');

    if (error) {
      console.error('OAuth error:', error);
      navigate('/login?error=auth_failed');
      return;
    }

    if (accessToken && refreshToken) {
      try {
        const payload = JSON.parse(atob(accessToken.split('.')[1]));
        const user = {
          userId: payload.userId,
          email: payload.email,
          name: payload.name,
        };

        login(accessToken, refreshToken, user);
        navigate('/');
      } catch (error) {
        console.error('Failed to parse token:', error);
        navigate('/login?error=token_invalid');
      }
    } else {
      navigate('/login?error=missing_tokens');
    }
  }, [searchParams, login, navigate]);

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
      }}
    >
      <div>Completing authentication...</div>
    </div>
  );
}
