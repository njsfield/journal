import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { NotificationProvider } from './contexts/NotificationContext';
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

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <NotificationProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/auth/callback" element={<AuthCallback />} />
                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Home />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/journals"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Journals />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/journals/new"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <CreateJournal />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/journals/edit/:id"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <EditJournal />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/journals/:id"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <JournalView />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/analysis"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Analysis />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              <NotificationContainer />
            </BrowserRouter>
          </NotificationProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};
