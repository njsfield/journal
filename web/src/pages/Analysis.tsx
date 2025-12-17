import { useState, useEffect } from 'react';
import { API_URL } from '../config';
import { authFetch } from '../utils/authFetch';
import { Toast } from '../components/Toast';
import { Card, CardContent, Button, Spinner } from '../ui';
import {
  analysisContainer,
  loadingContainer,
  contentWrapper,
  header,
  errorAlert,
  emptyState,
  emptyStateTitle,
  emptyStateDescription,
  generatedDate,
  analysisSummary,
  buttonWithSpinner,
} from './analysis.css';

interface UserAnalysis {
  analysisId: string;
  userId: string;
  summary: string;
  createdAt: string;
}

export function Analysis() {
  const [analysis, setAnalysis] = useState<UserAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);

  useEffect(() => {
    fetchLatestAnalysis();
  }, []);

  const fetchLatestAnalysis = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authFetch(`${API_URL}/analytics/latest`);

      if (!response.ok) {
        throw new Error('Failed to fetch analysis');
      }

      const data = await response.json();
      setAnalysis(data.analysis);
    } catch (err) {
      console.error('Error fetching analysis:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch analysis');
    } finally {
      setIsLoading(false);
    }
  };

  const generateNewAnalysis = async () => {
    setIsGenerating(true);
    setError(null);

    try {
      const response = await authFetch(`${API_URL}/analytics/generate`, {
        method: 'POST',
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to generate analysis');
      }

      const newAnalysis = await response.json();
      setAnalysis(newAnalysis);
      setToast({
        message: 'Analysis generated successfully!',
        type: 'success',
      });
    } catch (err) {
      console.error('Error generating analysis:', err);
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to generate analysis';
      setError(errorMessage);
      setToast({
        message: errorMessage,
        type: 'error',
      });
    } finally {
      setIsGenerating(false);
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
        <p>Loading analysis...</p>
      </div>
    );
  }

  return (
    <div className={analysisContainer}>
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <div className={contentWrapper}>
        <div className={header}>
          <h1 data-testid="analysis-title">Journal Analysis</h1>
          <Button
            onClick={generateNewAnalysis}
            disabled={isGenerating}
            data-testid="generate-analysis-button"
          >
            {isGenerating ? (
              <span className={buttonWithSpinner}>
                <Spinner style={{ width: '16px', height: '16px' }} />
                Generating...
              </span>
            ) : (
              'Generate New Analysis'
            )}
          </Button>
        </div>

        {error && (
          <div className={errorAlert} data-testid="error-message">
            <p style={{ margin: 0 }}>Error: {error}</p>
          </div>
        )}

        {!analysis && !error && (
          <Card>
            <CardContent className={emptyState}>
              <p className={emptyStateTitle} data-testid="empty-message">
                No analysis available yet
              </p>
              <p className={emptyStateDescription}>
                Generate your first psychological analysis based on your recent
                journal entries
              </p>
              <Button
                onClick={generateNewAnalysis}
                disabled={isGenerating}
                data-testid="generate-first-analysis-button"
              >
                {isGenerating ? (
                  <span className={buttonWithSpinner}>
                    <Spinner style={{ width: '16px', height: '16px' }} />
                    Generating...
                  </span>
                ) : (
                  'Generate Analysis'
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        {analysis && (
          <Card>
            <CardContent>
              <p className={generatedDate} data-testid="generated-date">
                Generated on {formatDate(analysis.createdAt)}
              </p>
              <div className={analysisSummary} data-testid="analysis-summary">
                {analysis.summary}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
