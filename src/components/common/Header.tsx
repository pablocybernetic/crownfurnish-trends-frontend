import { useCallback, useState, type FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { APP_CONFIG, ROUTES } from '../../utils/constants';
import { getInitials } from '../../utils/helpers';
import useAuth from '../../hooks/useAuth';
import type { ApiError } from '../../types';

const Header: FC = () => {
  const navigate = useNavigate();
  const { user, logout, loading } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = useCallback(async () => {
    setError(null);
    setIsLoggingOut(true);
    try {
      await logout();
      navigate(ROUTES.LOGIN);
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message);
    } finally {
      setIsLoggingOut(false);
    }
  }, [logout, navigate]);

  return (
    <header className="app-header">
      <div className="app-header__branding">
        <span className="app-header__logo" aria-hidden="true">CF</span>
        <div className="app-header__titles">
          <strong className="app-header__title">{APP_CONFIG.NAME}</strong>
          <span className="app-header__subtitle">Editorial Control Center</span>
        </div>
      </div>

      <div className="app-header__actions">
        {error && <span className="app-header__error" role="alert">{error}</span>}

        {user && (
          <div className="app-header__user">
            <span className="app-header__avatar" aria-hidden="true">
              {getInitials(user.name)}
            </span>
            <div className="app-header__user-details">
              <span className="app-header__user-name">{user.name}</span>
              <span className="app-header__user-role">{user.role}</span>
            </div>
          </div>
        )}

        <button
          type="button"
          className="app-header__logout"
          onClick={handleLogout}
          disabled={loading || isLoggingOut}
        >
          {isLoggingOut ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
    </header>
  );
};

export default Header;

