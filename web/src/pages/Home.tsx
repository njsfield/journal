import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { API_URL } from '../config';

export function Home() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    if (user) {
      try {
        await fetch(`${API_URL}/auth/logout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ userId: user.userId }),
        });
      } catch (error) {
        console.error('Logout API error:', error);
      }
    }

    logout();
    navigate('/login');
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        gap: '2rem',
      }}
    >
      <h1>Welcome to Journal</h1>
      {user && (
        <div style={{ textAlign: 'center' }}>
          <p>
            <strong>Email:</strong> {user.email}
          </p>
          {user.name && (
            <p>
              <strong>Name:</strong> {user.name}
            </p>
          )}
          <p>
            <strong>User ID:</strong> {user.userId}
          </p>
        </div>
      )}
      <div style={{ display: 'flex', gap: '1rem', flexDirection: 'column' }}>
        <button
          onClick={() => navigate('/journals')}
          style={{
            padding: '12px 24px',
            fontSize: '16px',
            cursor: 'pointer',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
          }}
        >
          View All Journals
        </button>
        <button
          onClick={() => navigate('/journals/new')}
          style={{
            padding: '12px 24px',
            fontSize: '16px',
            cursor: 'pointer',
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
          }}
        >
          Create New Journal
        </button>
        <button
          onClick={() => navigate('/analysis')}
          style={{
            padding: '12px 24px',
            fontSize: '16px',
            cursor: 'pointer',
            backgroundColor: '#6f42c1',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
          }}
        >
          View Analysis
        </button>
      </div>
      <button
        onClick={handleLogout}
        style={{
          padding: '12px 24px',
          fontSize: '16px',
          cursor: 'pointer',
          backgroundColor: '#dc3545',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
        }}
      >
        Logout
      </button>
    </div>
  );
}
