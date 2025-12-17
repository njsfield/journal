import { useState, useEffect, FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { API_URL } from '../config';
import { Toast } from '../components/Toast';
import { authFetch } from '../utils/authFetch';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Textarea,
  Label,
  Button,
  Spinner,
} from '../ui';
import {
  editJournalContainer,
  loadingContainer,
  errorContainer,
  errorText,
  form,
  formField,
  characterCount,
  buttonGroup,
} from './editJournal.css';

interface Journal {
  journalId: string;
  userId: string;
  title?: string;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export function EditJournal() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);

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
      setTitle(data.title || '');
      setBody(data.body);
    } catch (err) {
      console.error('Error fetching journal:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch journal');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!body.trim()) {
      setToast({
        message: 'Body is required',
        type: 'error',
      });
      return;
    }

    if (title.length > 50) {
      setToast({
        message: 'Title must be at most 50 characters',
        type: 'error',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await authFetch(`${API_URL}/journals/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title.trim() || undefined,
          body: body.trim(),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to update journal');
      }

      setToast({
        message: 'Journal updated successfully!',
        type: 'success',
      });

      setTimeout(() => {
        navigate(`/journals/${id}`);
      }, 1000);
    } catch (error) {
      console.error('Error updating journal:', error);
      setToast({
        message:
          error instanceof Error ? error.message : 'Failed to update journal',
        type: 'error',
      });
      setIsSubmitting(false);
    }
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

  return (
    <div className={editJournalContainer}>
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <Card style={{ maxWidth: '600px', width: '100%' }}>
        <CardHeader>
          <CardTitle data-testid="edit-journal-title">
            Edit Journal Entry
          </CardTitle>
          <CardDescription>Update your thoughts and experiences</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className={form}>
            <div className={formField}>
              <Label htmlFor="title">Title (Optional)</Label>
              <Input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={50}
                placeholder="Enter a title (max 50 characters)"
                disabled={isSubmitting}
                data-testid="journal-title-input"
              />
              <small className={characterCount}>
                {title.length}/50 characters
              </small>
            </div>

            <div className={formField}>
              <Label htmlFor="body">Body *</Label>
              <Textarea
                id="body"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write your journal entry here..."
                required
                rows={10}
                disabled={isSubmitting}
                data-testid="journal-body-input"
              />
            </div>

            <div className={buttonGroup}>
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate(`/journals/${id}`)}
                disabled={isSubmitting}
                data-testid="cancel-button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                data-testid="submit-button"
              >
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
