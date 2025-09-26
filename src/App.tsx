import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import ErrorBoundary from './components/common/ErrorBoundary';
import Header from './components/common/Header';
import Sidebar from './components/common/Sidebar';
import LoginForm from './components/auth/LoginForm';
import ProtectedRoute from './components/auth/ProtectedRoute';
import PostsList from './components/posts/PostsList';
import CategoriesList from './components/categories/CategoriesList';
import TagsList from './components/tags/TagsList';
import { ROUTES } from './utils/constants';
import useAuth from './hooks/useAuth';
import PublicPostsPage from './components/public/PublicPostsPage';
import PublicPostPage from './components/public/PublicPostPage';

const DashboardLayout = () => {
  return (
    <div className="app-shell">
      <Header />
      <div className="app-shell__body">
        <Sidebar />
        <main className="app-shell__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

const LoginPage = () => {
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const state = location.state as { from?: { pathname: string } } | undefined;
  const redirectPath = state?.from?.pathname ?? ROUTES.POSTS;

  if (isAuthenticated) {
    return <Navigate to={redirectPath} replace />;
  }

  return (
    <div className="auth-page">
      <div className="auth-page__panel">
        <LoginForm />
      </div>
      <div className="auth-page__aside">
        <h2>Editorial insights at your fingertips</h2>
        <p>
          Use the seeded admin or editor accounts to explore the CrownFurnish Trends CMS. Create drafts,
          organise categories, and curate tags for upcoming stories.
        </p>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <ErrorBoundary>
      <Routes>
        <Route path={ROUTES.HOME} element={<PublicPostsPage />} />
        <Route path={ROUTES.POST_DETAIL} element={<PublicPostPage />} />
        <Route path={ROUTES.LOGIN} element={<LoginPage />} />
        <Route path={ROUTES.DASHBOARD} element={<Navigate to={ROUTES.POSTS} replace />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path={ROUTES.POSTS} element={<PostsList />} />
            <Route path={ROUTES.CATEGORIES} element={<CategoriesList />} />
            <Route path={ROUTES.TAGS} element={<TagsList />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
      </Routes>
    </ErrorBoundary>
  );
};

export default App;
