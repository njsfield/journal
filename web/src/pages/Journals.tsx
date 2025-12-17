import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { API_URL } from '../config';
import { authFetch } from '../utils/authFetch';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  Spinner,
} from '../ui';
import {
  journalsContainer,
  loadingContainer,
  errorContainer,
  errorText,
  contentWrapper,
  header,
  emptyState,
  journalsList,
  journalCard,
  journalCardHeader,
  journalDate,
  journalSummary,
  pagination as paginationStyles,
  pageInfo,
} from './journals.css';

interface JournalSummary {
  journalId: string;
  title?: string;
  summary: string;
  createdAt: string;
}

interface PaginatedResponse {
  journals: JournalSummary[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export function Journals() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [journals, setJournals] = useState<JournalSummary[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const currentPage = parseInt(searchParams.get('page') || '1', 10);

  useEffect(() => {
    fetchJournals(currentPage);
  }, [currentPage]);

  const fetchJournals = async (page: number) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authFetch(
        `${API_URL}/journals?page=${page}&pageSize=10`
      );

      if (!response.ok) {
        throw new Error('Failed to fetch journals');
      }

      const data: PaginatedResponse = await response.json();
      setJournals(data.journals);
      setPagination({
        page: data.page,
        pageSize: data.pageSize,
        total: data.total,
        totalPages: data.totalPages,
      });
    } catch (err) {
      console.error('Error fetching journals:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch journals');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePageChange = (newPage: number) => {
    setSearchParams({ page: newPage.toString() });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <div className={loadingContainer}>
        <Spinner data-testid="loading-spinner" />
        <p>Loading journals...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={errorContainer}>
        <p className={errorText} data-testid="error-message">
          Error: {error}
        </p>
        <Button onClick={() => fetchJournals(currentPage)} data-testid="retry-button">
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className={journalsContainer}>
      <div className={contentWrapper}>
        <div className={header}>
          <h1 data-testid="journals-title">My Journals</h1>
        </div>

        {journals.length === 0 ? (
          <Card>
            <CardContent className={emptyState}>
              <p style={{ marginBottom: '1rem' }} data-testid="empty-message">
                No journals yet
              </p>
              <Button
                onClick={() => navigate('/journals/new')}
                data-testid="create-first-journal-button"
              >
                Create Your First Journal
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className={journalsList}>
              {journals.map((journal) => (
                <Card
                  key={journal.journalId}
                  className={journalCard}
                  onClick={() => navigate(`/journals/${journal.journalId}`)}
                  data-testid="journal-item"
                >
                  <CardHeader>
                    <div className={journalCardHeader}>
                      <CardTitle data-testid="journal-item-title">
                        {journal.title || 'Untitled'}
                      </CardTitle>
                      <span className={journalDate} data-testid="journal-item-date">
                        {formatDate(journal.createdAt)}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className={journalSummary} data-testid="journal-item-summary">
                      {journal.summary}
                      {journal.summary.length >= 400 && '...'}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className={paginationStyles}>
                <Button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  variant="outline"
                  size="sm"
                  data-testid="previous-page-button"
                >
                  Previous
                </Button>
                <span className={pageInfo} data-testid="page-info">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <Button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.totalPages}
                  variant="outline"
                  size="sm"
                  data-testid="next-page-button"
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
