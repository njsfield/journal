import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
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
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Home />
                </ProtectedRoute>
              }
            />
            <Route
              path="/journals"
              element={
                <ProtectedRoute>
                  <Journals />
                </ProtectedRoute>
              }
            />
            <Route
              path="/journals/new"
              element={
                <ProtectedRoute>
                  <CreateJournal />
                </ProtectedRoute>
              }
            />
            <Route
              path="/journals/edit/:id"
              element={
                <ProtectedRoute>
                  <EditJournal />
                </ProtectedRoute>
              }
            />
            <Route
              path="/journals/:id"
              element={
                <ProtectedRoute>
                  <JournalView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/analysis"
              element={
                <ProtectedRoute>
                  <Analysis />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
};
