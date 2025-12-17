import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { API_URL } from '../config';
import { authFetch } from '../utils/authFetch';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Button,
  Spinner,
} from '../ui';
import {
  journalViewContainer,
  loadingContainer,
  errorContainer,
  errorText,
  contentWrapper,
  actionBar,
  metadata,
  journalBody,
} from './journalView.css';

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
      const response = await authFetch(`${API_URL}/journals/${journalId}`);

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
      <div className={loadingContainer}>
        <Spinner data-testid="loading-spinner" />
        <p>Loading journal...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={errorContainer}>
        <p className={errorText} data-testid="error-message">
          Error: {error}
        </p>
        <Button
          onClick={() => navigate('/journals')}
          data-testid="back-to-journals-button"
        >
          Back to Journals
        </Button>
      </div>
    );
  }

  if (!journal) {
    return null;
  }

  return (
    <div className={journalViewContainer}>
      <div className={contentWrapper}>
        <div className={actionBar}>
          <Button
            variant="secondary"
            onClick={() => navigate('/journals')}
            data-testid="back-to-journals-button"
          >
            &larr; Back to Journals
          </Button>
          <Button
            onClick={() => navigate(`/journals/edit/${journal.journalId}`)}
            data-testid="edit-journal-button"
          >
            Edit Journal
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle data-testid="journal-title">
              {journal.title || 'Untitled'}
            </CardTitle>
            <CardDescription>
              <div className={metadata}>
                <div data-testid="created-date">
                  <strong>Created:</strong> {formatDate(journal.createdAt)}
                </div>
                {journal.updatedAt !== journal.createdAt && (
                  <div data-testid="updated-date">
                    <strong>Updated:</strong> {formatDate(journal.updatedAt)}
                  </div>
                )}
              </div>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className={journalBody} data-testid="journal-body">
              {journal.body}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
