import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { API_URL } from '../config';

interface Journal {
  journalId: string;
  userId: string;
  title?: string;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export function JournalView() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { accessToken } = useAuth();
  const [journal, setJournal] = useState<Journal | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchJournal(id);
    }
  }, [id]);

  const fetchJournal = async (journalId: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/journals/${journalId}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (response.status === 404) {
        setError('Journal not found');
        return;
      }

      if (!response.ok) {
        throw new Error('Failed to fetch journal');
      }

      const data: Journal = await response.json();
      setJournal(data);
    } catch (err) {
      console.error('Error fetching journal:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch journal');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }}
      >
        <p>Loading journal...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          gap: '1rem',
        }}
      >
        <p style={{ color: '#dc3545' }}>Error: {error}</p>
        <button
          onClick={() => navigate('/journals')}
          style={{
            padding: '8px 16px',
            fontSize: '14px',
            cursor: 'pointer',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
          }}
        >
          Back to Journals
        </button>
      </div>
    );
  }

  if (!journal) {
    return null;
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        padding: '2rem',
      }}
    >
      <div
        style={{
          maxWidth: '800px',
          width: '100%',
          margin: '0 auto',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '2rem',
          }}
        >
          <button
            onClick={() => navigate('/journals')}
            style={{
              padding: '8px 16px',
              fontSize: '14px',
              cursor: 'pointer',
              backgroundColor: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
            }}
          >
            &larr; Back to Journals
          </button>
          <button
            onClick={() => navigate(`/journals/edit/${journal.journalId}`)}
            style={{
              padding: '8px 16px',
              fontSize: '14px',
              cursor: 'pointer',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
            }}
          >
            Edit Journal
          </button>
        </div>

        <div
          style={{
            backgroundColor: 'white',
            border: '1px solid #dee2e6',
            borderRadius: '8px',
            padding: '2rem',
          }}
        >
          <h1 style={{ marginBottom: '1rem' }}>
            {journal.title || 'Untitled'}
          </h1>
          <div
            style={{
              display: 'flex',
              gap: '1.5rem',
              marginBottom: '2rem',
              fontSize: '0.875rem',
              color: '#6c757d',
            }}
          >
            <div>
              <strong>Created:</strong> {formatDate(journal.createdAt)}
            </div>
            {journal.updatedAt !== journal.createdAt && (
              <div>
                <strong>Updated:</strong> {formatDate(journal.updatedAt)}
              </div>
            )}
          </div>
          <div
            style={{
              whiteSpace: 'pre-wrap',
              lineHeight: '1.6',
              color: '#212529',
            }}
          >
            {journal.body}
          </div>
        </div>
      </div>
    </div>
  );
}
