import { useState, ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, Moon, Sun, Power } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { Button } from '../ui';
import { API_URL } from '../config';
import { NotificationBadge } from './NotificationBadge';
import * as styles from './layout.css';

interface LayoutProps {
  children: ReactNode;
  hasUnreadAnalysis: boolean;
  setHasUnreadAnalysis: (value: boolean) => void;
}

export function Layout({ children, hasUnreadAnalysis, setHasUnreadAnalysis }: LayoutProps) {
  const { user, logout } = useAuth();
  const { effectiveTheme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    if (user) {
      try {
        await fetch(`${API_URL}/auth/logout`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: user.userId }),
        });
      } catch (error) {
        console.error('Logout API error:', error);
      }
    }
    logout();
    navigate('/login');
  };

  const toggleTheme = () => {
    setTheme(effectiveTheme === 'dark' ? 'light' : 'dark');
  };

  const handleAnalysisClick = () => {
    setHasUnreadAnalysis(false);
  };

  const menuItems = [
    { label: 'Journals', path: '/journals', testId: 'nav-journals' },
    { label: 'Analysis', path: '/analysis', testId: 'nav-analysis', badge: true },
  ];

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <div className={styles.headerContainer}>
          <Link to="/" className={styles.logo} data-testid="logo">
            Journal
          </Link>

          {/* Desktop Navigation */}
          <nav className={styles.nav}>
            {menuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={styles.navLink}
                data-testid={item.testId}
                onClick={item.badge ? handleAnalysisClick : undefined}
              >
                {item.label}
                {item.badge && <NotificationBadge show={hasUnreadAnalysis} />}
              </Link>
            ))}

            <Button
              variant="default"
              size="sm"
              onClick={() => navigate('/journals/new')}
              data-testid="nav-create"
            >
              Create Journal
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              data-testid="nav-logout"
              aria-label="Logout"
            >
              <Power size={20} />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className={styles.themeToggle}
              data-testid="theme-toggle"
              aria-label="Toggle theme"
            >
              {effectiveTheme === 'dark' ? (
                <Sun size={20} />
              ) : (
                <Moon size={20} />
              )}
            </Button>
          </nav>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className={styles.mobileMenuButton}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="mobile-menu-button"
            aria-label="Toggle menu"
          >
            <Menu size={24} />
          </Button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className={styles.mobileMenu} data-testid="mobile-menu">
            {menuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={styles.navLink}
                data-testid={`mobile-${item.testId}`}
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (item.badge) handleAnalysisClick();
                }}
              >
                {item.label}
                {item.badge && <NotificationBadge show={hasUnreadAnalysis} />}
              </Link>
            ))}

            <Button
              variant="default"
              size="sm"
              onClick={() => {
                navigate('/journals/new');
                setMobileMenuOpen(false);
              }}
              data-testid="mobile-nav-create"
            >
              Create Journal
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              data-testid="mobile-nav-logout"
              aria-label="Logout"
            >
              <Power size={16} /> Logout
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={toggleTheme}
              data-testid="mobile-theme-toggle"
            >
              {effectiveTheme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </Button>
          </div>
        )}
      </header>

      <main className={styles.main}>{children}</main>
    </div>
  );
}
