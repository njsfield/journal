import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { API_URL } from '../config';
import { authFetch } from '../utils/authFetch';
import { Card, CardContent, Spinner } from '../ui';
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
  markdownBlockquote,
  markdownParagraph,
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
  const [error, setError] = useState<string | null>(null);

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
      <div className={contentWrapper}>
        <div className={header}>
          <h1 data-testid="analysis-title">Journal Analysis</h1>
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
                Your analysis will be automatically generated after you create journal entries
              </p>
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
                <ReactMarkdown
                  components={{
                    blockquote: ({ children }) => (
                      <blockquote className={markdownBlockquote}>{children}</blockquote>
                    ),
                    p: ({ children }) => (
                      <p className={markdownParagraph}>{children}</p>
                    ),
                  }}
                >
                  {analysis.summary}
                </ReactMarkdown>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
