import { useState, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { NotificationProvider, useNotification } from './contexts/NotificationContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Layout } from './components/Layout';
import { NotificationContainer } from './components/NotificationContainer';
import { Login } from './pages/Login';
import { AuthCallback } from './pages/AuthCallback';
import { Home } from './pages/Home';
import { CreateJournal } from './pages/CreateJournal';
import { Journals } from './pages/Journals';
import { JournalView } from './pages/JournalView';
import { EditJournal } from './pages/EditJournal';
import { Analysis } from './pages/Analysis';
import { useWebSocket } from './hooks/useWebSocket';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function AppRoutes() {
  const { addNotification } = useNotification();
  const navigate = useNavigate();
  const [hasUnreadAnalysis, setHasUnreadAnalysis] = useState(false);

  const handleAnalysisUpdated = useCallback((data: any) => {
    console.log('Analysis updated, showing notification');
    setHasUnreadAnalysis(true);
    addNotification(
      'Your analysis has been updated!',
      'success',
      () => navigate('/analysis')
    );
  }, [addNotification, navigate]);

  useWebSocket(handleAnalysisUpdated);

  return (
    <>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout hasUnreadAnalysis={hasUnreadAnalysis} setHasUnreadAnalysis={setHasUnreadAnalysis}>
                <Home />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/journals"
          element={
            <ProtectedRoute>
              <Layout hasUnreadAnalysis={hasUnreadAnalysis} setHasUnreadAnalysis={setHasUnreadAnalysis}>
                <Journals />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/journals/new"
          element={
            <ProtectedRoute>
              <Layout hasUnreadAnalysis={hasUnreadAnalysis} setHasUnreadAnalysis={setHasUnreadAnalysis}>
                <CreateJournal />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/journals/edit/:id"
          element={
            <ProtectedRoute>
              <Layout hasUnreadAnalysis={hasUnreadAnalysis} setHasUnreadAnalysis={setHasUnreadAnalysis}>
                <EditJournal />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/journals/:id"
          element={
            <ProtectedRoute>
              <Layout hasUnreadAnalysis={hasUnreadAnalysis} setHasUnreadAnalysis={setHasUnreadAnalysis}>
                <JournalView />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/analysis"
          element={
            <ProtectedRoute>
              <Layout hasUnreadAnalysis={hasUnreadAnalysis} setHasUnreadAnalysis={setHasUnreadAnalysis}>
                <Analysis />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <NotificationContainer />
    </>
  );
}

export const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <NotificationProvider>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </NotificationProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};
