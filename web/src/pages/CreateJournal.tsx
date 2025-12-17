import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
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
} from '../ui';
import {
  createJournalContainer,
  form,
  formField,
  characterCount,
  buttonGroup,
} from './createJournal.css';

export function CreateJournal() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);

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
      const response = await authFetch(`${API_URL}/journals`, {
        method: 'POST',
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
        throw new Error(errorData.message || 'Failed to create journal');
      }

      setToast({
        message: 'Journal created successfully!',
        type: 'success',
      });

      setTimeout(() => {
        navigate('/');
      }, 1000);
    } catch (error) {
      console.error('Error creating journal:', error);
      setToast({
        message:
          error instanceof Error ? error.message : 'Failed to create journal',
        type: 'error',
      });
      setIsSubmitting(false);
    }
  };

  return (
    <div className={createJournalContainer}>
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <Card style={{ maxWidth: '600px', width: '100%' }}>
        <CardHeader>
          <CardTitle data-testid="create-journal-title">
            Create New Journal Entry
          </CardTitle>
          <CardDescription>Write your thoughts and experiences</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} noValidate className={form}>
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
                onClick={() => navigate('/')}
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
                {isSubmitting ? 'Creating...' : 'Create Journal'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
