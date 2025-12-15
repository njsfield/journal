import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { API_URL } from '../config';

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
  const { accessToken } = useAuth();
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
      const response = await fetch(
        `${API_URL}/journals?page=${page}&pageSize=10`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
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
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }}
      >
        <p>Loading journals...</p>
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
          onClick={() => fetchJournals(currentPage)}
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
          Retry
        </button>
      </div>
    );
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
          <h1>My Journals</h1>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              onClick={() => navigate('/journals/new')}
              style={{
                padding: '10px 20px',
                fontSize: '14px',
                cursor: 'pointer',
                backgroundColor: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
              }}
            >
              New Journal
            </button>
            <button
              onClick={() => navigate('/')}
              style={{
                padding: '10px 20px',
                fontSize: '14px',
                cursor: 'pointer',
                backgroundColor: '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
              }}
            >
              Home
            </button>
          </div>
        </div>

        {journals.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '3rem',
              backgroundColor: '#f8f9fa',
              borderRadius: '8px',
            }}
          >
            <p style={{ marginBottom: '1rem' }}>No journals yet</p>
            <button
              onClick={() => navigate('/journals/new')}
              style={{
                padding: '10px 20px',
                fontSize: '14px',
                cursor: 'pointer',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
              }}
            >
              Create Your First Journal
            </button>
          </div>
        ) : (
          <>
            <div
              style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
            >
              {journals.map((journal) => (
                <div
                  key={journal.journalId}
                  onClick={() => navigate(`/journals/${journal.journalId}`)}
                  style={{
                    padding: '1.5rem',
                    backgroundColor: 'white',
                    border: '1px solid #dee2e6',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    transition: 'box-shadow 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow =
                      '0 4px 6px rgba(0, 0, 0, 0.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      marginBottom: '0.5rem',
                    }}
                  >
                    <h3 style={{ margin: 0 }}>{journal.title || 'Untitled'}</h3>
                    <span style={{ fontSize: '0.875rem', color: '#6c757d' }}>
                      {formatDate(journal.createdAt)}
                    </span>
                  </div>
                  <p style={{ margin: 0, color: '#495057' }}>
                    {journal.summary}
                    {journal.summary.length >= 400 && '...'}
                  </p>
                </div>
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: '0.5rem',
                  marginTop: '2rem',
                }}
              >
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  style={{
                    padding: '8px 16px',
                    fontSize: '14px',
                    cursor: pagination.page === 1 ? 'not-allowed' : 'pointer',
                    backgroundColor:
                      pagination.page === 1 ? '#e9ecef' : '#007bff',
                    color: pagination.page === 1 ? '#6c757d' : 'white',
                    border: 'none',
                    borderRadius: '4px',
                  }}
                >
                  Previous
                </button>
                <span>
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.totalPages}
                  style={{
                    padding: '8px 16px',
                    fontSize: '14px',
                    cursor:
                      pagination.page === pagination.totalPages
                        ? 'not-allowed'
                        : 'pointer',
                    backgroundColor:
                      pagination.page === pagination.totalPages
                        ? '#e9ecef'
                        : '#007bff',
                    color:
                      pagination.page === pagination.totalPages
                        ? '#6c757d'
                        : 'white',
                    border: 'none',
                    borderRadius: '4px',
                  }}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
