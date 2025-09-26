import { FormEvent, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { DEMO_ACCOUNTS, ROUTES } from '../../utils/constants';
import { validateLogin } from '../../utils/validators';
import type { ApiError } from '../../types';

type DemoRole = keyof typeof DEMO_ACCOUNTS;

const LoginForm = () => {
  const navigate = useNavigate();
  const { login, loading } = useAuth();
  const demoAccounts = useMemo(() => ({
    admin: DEMO_ACCOUNTS.ADMIN,
    editor: DEMO_ACCOUNTS.EDITOR,
  }), []);

  const [email, setEmail] = useState(demoAccounts.admin.email);
  const [password, setPassword] = useState(demoAccounts.admin.password);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError(null);

    const { isValid, errors: validationErrors } = validateLogin({ email, password });
    if (!isValid) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});

    try {
      await login(email, password);
      navigate(ROUTES.POSTS);
    } catch (error) {
      const apiError = error as ApiError;
      setServerError(apiError.message);
    }
  };

  const swapAccount = (role: DemoRole) => {
    const account = demoAccounts[role];
    setEmail(account.email);
    setPassword(account.password);
    setErrors({});
    setServerError(null);
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <div className="auth-form__header">
        <h1>Welcome back</h1>
        <p>Sign in with your editorial credentials to manage trends content.</p>
      </div>

      {serverError && (
        <div className="auth-form__alert" role="alert">
          {serverError}
        </div>
      )}

      <label className="auth-form__field">
        <span>Email</span>
        <input
          type="email"
          name="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          required
        />
        {errors.email && <small>{errors.email.join(' ')}</small>}
      </label>

      <label className="auth-form__field">
        <span>Password</span>
        <input
          type="password"
          name="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
          required
        />
        {errors.password && <small>{errors.password.join(' ')}</small>}
      </label>

      <div className="auth-form__actions">
        <button type="submit" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </div>

      <div className="auth-form__footer">
        <span>Quick fill:</span>
        <button
          type="button"
          className="link"
          onClick={() => swapAccount('admin')}
        >
          Admin
        </button>
        <button
          type="button"
          className="link"
          onClick={() => swapAccount('editor')}
        >
          Editor
        </button>
      </div>
    </form>
  );
};

export default LoginForm;

