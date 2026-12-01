import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, MailCheck } from 'lucide-react';
import { authApi } from '../services/endpoints';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { TextField } from '../components/Fields';

export default function ForgotPassword() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (ev) => {
    ev.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Enter a valid email address.');
    setError('');
    setBusy(true);
    try {
      await authApi.forgot(email);
      setSent(true);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <div className="stack-lg center">
        <MailCheck size={40} className="accent-text" />
        <h1>Check your mail</h1>
        <p className="muted">If that email is registered, a reset link is on its way. It expires in 30 minutes.</p>
        <Link to="/login" className="btn btn-primary btn-block">
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="stack-lg">
      <div>
        <div className="eyebrow">Lost your bearings?</div>
        <h1>Reset your password</h1>
        <p className="muted">Enter your email and we will send a reset link.</p>
      </div>
      <TextField label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={error} />
      <button className="btn btn-primary btn-block" disabled={busy}>
        {busy && <Loader2 className="spin" size={16} />} Send reset link
      </button>
      <p className="muted center">
        <Link to="/login">Back to sign in</Link>
      </p>
    </form>
  );
}
