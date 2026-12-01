import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';
import { PasswordField, TextField } from '../components/Fields';

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email address.';
    if (!form.password) e.password = 'Enter your password.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setBusy(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome aboard, ${user.fullName.split(' ')[0]}!`);
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not sign you in.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="stack-lg">
      <div>
        <div className="eyebrow">Welcome back</div>
        <h1>Sign in to your ship</h1>
        <p className="muted">Pick up your voyage where you left off.</p>
      </div>
      <TextField label="Email" type="email" autoComplete="email" value={form.email} onChange={set('email')} error={errors.email} />
      <PasswordField
        label="Password"
        autoComplete="current-password"
        value={form.password}
        onChange={set('password')}
        error={errors.password}
      />
      <div className="row-between">
        <span />
        <Link to="/forgot-password">Forgot password?</Link>
      </div>
      <button className="btn btn-primary btn-block" disabled={busy}>
        {busy && <Loader2 className="spin" size={16} />} Sign in
      </button>
      <p className="muted center">
        New to the crew? <Link to="/register">Create an account</Link>
      </p>
    </form>
  );
}
