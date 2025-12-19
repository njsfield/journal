import { useState, FormEvent, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../config';
import { useNotification } from '../contexts/NotificationContext';
import { authFetch } from '../utils/authFetch';
import { PromptModal } from '../components/PromptModal';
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

interface Prompt {
  promptId: string;
  prompt: string;
  createdAt: string;
}

export function CreateJournal() {
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentPrompt, setCurrentPrompt] = useState<Prompt | null>(null);
  const [showPromptModal, setShowPromptModal] = useState(false);

  useEffect(() => {
    fetchLatestPrompt();
  }, []);

  const fetchLatestPrompt = async () => {
    try {
      const response = await authFetch(`${API_URL}/prompts/latest`);
      if (!response.ok) {
        return;
      }

      const data = await response.json();
      if (data.prompt) {
        const dismissedKey = `prompt-dismissed-${data.prompt.promptId}`;
        const wasDismissed = localStorage.getItem(dismissedKey) === 'true';

        if (!wasDismissed) {
          setCurrentPrompt(data.prompt);
          setShowPromptModal(true);
        }
      }
    } catch (error) {
      console.error('Error fetching prompt:', error);
    }
  };

  const handleAcknowledgePrompt = async () => {
    if (!currentPrompt) return;

    try {
      await authFetch(`${API_URL}/prompts/acknowledge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ promptId: currentPrompt.promptId }),
      });

      // Clear from localStorage since it's acknowledged
      localStorage.removeItem(`prompt-dismissed-${currentPrompt.promptId}`);
      setShowPromptModal(false);
    } catch (error) {
      console.error('Error acknowledging prompt:', error);
      setShowPromptModal(false);
    }
  };

  const handleDismissPrompt = () => {
    if (!currentPrompt) return;

    // Store dismissal in localStorage so modal reappears on next visit
    localStorage.setItem(`prompt-dismissed-${currentPrompt.promptId}`, 'true');
    setShowPromptModal(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!body.trim()) {
      addNotification('Body is required', 'error');
      return;
    }

    if (title.length > 50) {
      addNotification('Title must be at most 50 characters', 'error');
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

      addNotification('Journal created successfully!', 'success');

      setTimeout(() => {
        navigate('/');
      }, 1000);
    } catch (error) {
      console.error('Error creating journal:', error);
      addNotification(
        error instanceof Error ? error.message : 'Failed to create journal',
        'error'
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div className={createJournalContainer}>
      {showPromptModal && currentPrompt && (
        <PromptModal
          prompt={currentPrompt.prompt}
          promptId={currentPrompt.promptId}
          onAcknowledge={handleAcknowledgePrompt}
          onDismiss={handleDismissPrompt}
        />
      )}
      <Card style={{ maxWidth: '600px', width: '100%', background: 'none' }}>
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
