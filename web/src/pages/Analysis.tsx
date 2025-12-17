import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../config';
import { authFetch } from '../utils/authFetch';
import { Toast } from '../components/Toast';

interface UserAnalysis {
  analysisId: string;
  userId: string;
  summary: string;
  createdAt: string;
}

export function Analysis() {
  const navigate = useNavigate();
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
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }}
      >
        <p>Loading analysis...</p>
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
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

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
          <h1>Journal Analysis</h1>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              onClick={generateNewAnalysis}
              disabled={isGenerating}
              style={{
                padding: '10px 20px',
                fontSize: '14px',
                cursor: isGenerating ? 'not-allowed' : 'pointer',
                backgroundColor: isGenerating ? '#6c757d' : '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
              }}
            >
              {isGenerating ? (
                <span
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <span
                    className="spinner"
                    data-testid="loading-spinner"
                    style={{
                      width: '16px',
                      height: '16px',
                      border: '2px solid #ffffff',
                      borderTopColor: 'transparent',
                      borderRadius: '50%',
                      animation: 'spin 0.8s linear infinite',
                    }}
                  />
                  Generating...
                </span>
              ) : (
                'Generate New Analysis'
              )}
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

        {error && (
          <div
            style={{
              padding: '1rem',
              marginBottom: '1rem',
              backgroundColor: '#f8d7da',
              color: '#721c24',
              borderRadius: '4px',
              border: '1px solid #f5c6cb',
            }}
          >
            <p style={{ margin: 0 }}>Error: {error}</p>
          </div>
        )}

        {!analysis && !error && (
          <div
            style={{
              textAlign: 'center',
              padding: '3rem',
              backgroundColor: '#f8f9fa',
              borderRadius: '8px',
            }}
          >
            <p style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>
              No analysis available yet
            </p>
            <p style={{ marginBottom: '1.5rem', color: '#6c757d' }}>
              Generate your first psychological analysis based on your recent
              journal entries
            </p>
            <button
              onClick={generateNewAnalysis}
              disabled={isGenerating}
              style={{
                padding: '12px 24px',
                fontSize: '16px',
                cursor: isGenerating ? 'not-allowed' : 'pointer',
                backgroundColor: isGenerating ? '#6c757d' : '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
              }}
            >
              {isGenerating ? (
                <span
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                  }}
                >
                  <span
                    className="spinner"
                    data-testid="loading-spinner"
                    style={{
                      width: '16px',
                      height: '16px',
                      border: '2px solid #ffffff',
                      borderTopColor: 'transparent',
                      borderRadius: '50%',
                      animation: 'spin 0.8s linear infinite',
                    }}
                  />
                  Generating...
                </span>
              ) : (
                'Generate Analysis'
              )}
            </button>
          </div>
        )}

        {analysis && (
          <div
            style={{
              backgroundColor: 'white',
              border: '1px solid #dee2e6',
              borderRadius: '8px',
              padding: '2rem',
            }}
          >
            <div style={{ marginBottom: '1.5rem' }}>
              <p style={{ color: '#6c757d', margin: 0, fontSize: '0.9rem' }}>
                Generated on {formatDate(analysis.createdAt)}
              </p>
            </div>
            <div
              style={{
                lineHeight: '1.8',
                whiteSpace: 'pre-wrap',
                color: '#212529',
              }}
            >
              {analysis.summary}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
