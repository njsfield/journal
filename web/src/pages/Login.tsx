import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui';
import { API_URL } from '../config';
import { loginContainer } from './login.css';

export function Login() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const handleGoogleLogin = () => {
    window.location.href = `${API_URL}/auth/google`;
  };

  return (
    <div className={loginContainer}>
      <Card style={{ maxWidth: '400px', width: '100%' }}>
        <CardHeader>
          <CardTitle data-testid="login-title">Journal</CardTitle>
          <CardDescription>
            Sign in with your Google account to continue
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={handleGoogleLogin}
            style={{ width: '100%' }}
            data-testid="google-login-button"
          >
            Sign in with Google
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
