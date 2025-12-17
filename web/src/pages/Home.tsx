import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../ui';
import { homeContainer, userInfo } from './home.css';

export function Home() {
  const { user } = useAuth();

  return (
    <div className={homeContainer}>
      <Card style={{ maxWidth: '600px', width: '100%', background: 'none' }}>
        <CardHeader>
          <CardTitle data-testid="welcome-title" style={{ fontSize: '2.5rem' }}>
            Welcome to Journal
          </CardTitle>
        </CardHeader>
        {user && (
          <CardContent>
            <div className={userInfo}>
              <p data-testid="user-email">{user.email}</p>
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
