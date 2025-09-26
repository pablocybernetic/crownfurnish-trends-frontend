import { Link, NavLink } from 'react-router-dom';
import { APP_CONFIG, ROUTES } from '../../utils/constants';
import useAuth from '../../hooks/useAuth';

const PublicHeader = () => {
  const { isAuthenticated } = useAuth();

  return (
    <header className="public-header">
      <Link to={ROUTES.HOME} className="public-header__brand">
        <span className="public-header__logo" aria-hidden="true">CF</span>
        <div>
          {/* logo image link */}
          <img src="https://crownfurnish.com/cdn/shop/files/logo-942157c2.png?v=1756970301&width=120" alt="Crown Furnish Logo" />
        </div>
      </Link>

      <nav aria-label="Primary">
        <ul className="public-header__nav">
          <li>
            <NavLink to={ROUTES.HOME} end className={({ isActive }) => (isActive ? 'active' : '')}>
              Home
            </NavLink>
          </li>
          {isAuthenticated ? (
            <li>
              <NavLink to={ROUTES.POSTS} className={({ isActive }) => (isActive ? 'active' : '')}>Dashboard</NavLink>
            </li>
          ) : (
            <li>
              <NavLink to={ROUTES.LOGIN} className={({ isActive }) => (isActive ? 'active' : '')}>Sign in</NavLink>
            </li>
          )}
        </ul>
      </nav>
    </header>
  );
};

export default PublicHeader;




