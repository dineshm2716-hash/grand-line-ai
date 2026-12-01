import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Loader2, LogOut, Moon, Sun, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../components/ConfirmDialog';
import { userApi } from '../services/endpoints';
import { getErrorMessage, getFieldErrors } from '../services/api';
import { PageHeader } from '../components/Feedback';
import { PasswordField, TextField } from '../components/Fields';
import { fileToAvatar, initials } from '../utils/format';

export default function Cabin() {
  const { user, setUser, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const toast = useToast();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const [name, setName] = useState(user.fullName);
  const [nameError, setNameError] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwErrors, setPwErrors] = useState({});
  const [savingPw, setSavingPw] = useState(false);

  const saveName = async (ev) => {
    ev.preventDefault();
    if (name.trim().length < 2) return setNameError('Enter at least 2 characters.');
    setNameError('');
    setSavingName(true);
    try {
      setUser(await userApi.update({ fullName: name.trim() }));
      toast.success('Name updated.');
    } catch (e) {
      setNameError(getFieldErrors(e).fullName || '');
      toast.error(getErrorMessage(e));
    } finally {
      setSavingName(false);
    }
  };

  const pickImage = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await fileToAvatar(file);
      setUser(await userApi.update({ profileImage: dataUrl }));
      toast.success('Profile picture updated.');
    } catch (err) {
      toast.error(err.response ? getErrorMessage(err) : err.message);
    }
  };

  const removeImage = async () => {
    try {
      setUser(await userApi.update({ profileImage: '' }));
      toast.success('Profile picture removed.');
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  const toggleNotify = async (key, value) => {
    try {
      setUser(await userApi.update({ [key]: value }));
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  const changePassword = async (ev) => {
    ev.preventDefault();
    const e = {};
    if (!pw.currentPassword) e.currentPassword = 'Enter your current password.';
    if (pw.newPassword.length < 8) e.newPassword = 'Use at least 8 characters.';
    if (pw.confirm !== pw.newPassword) e.confirm = 'Passwords do not match.';
    setPwErrors(e);
    if (Object.keys(e).length) return;
    setSavingPw(true);
    try {
      await userApi.changePassword({ currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      toast.success('Password changed.');
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      setPwErrors({ currentPassword: err.response?.status === 400 ? getErrorMessage(err) : '' });
      toast.error(getErrorMessage(err));
    } finally {
      setSavingPw(false);
    }
  };

  const signOut = async () => {
    const ok = await confirm({ title: 'Log out?', message: 'You will need to sign in again to continue.', confirmLabel: 'Log out' });
    if (!ok) return;
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      <PageHeader eyebrow="Captain's Cabin" title="Profile & settings" subtitle="Manage your account, appearance and reminders." />
      <div className="split">
        <div className="stack-lg">
          <section className="card stack-lg">
            <h2>Profile</h2>
            <div className="row" style={{ gap: 18 }}>
              <div className="avatar-lg">{user.profileImage ? <img src={user.profileImage} alt="Your profile" /> : initials(user.fullName)}</div>
              <div className="stack">
                <div className="row">
                  <button className="btn btn-ghost btn-sm" onClick={() => fileRef.current?.click()}><Camera size={14} /> Upload picture</button>
                  {user.profileImage && <button className="btn btn-ghost btn-sm" onClick={removeImage}><Trash2 size={14} /> Remove</button>}
                </div>
                <small>Images are cropped to a small square.</small>
                <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickImage} aria-label="Upload profile picture" />
              </div>
            </div>
            <form className="stack" onSubmit={saveName} noValidate>
              <TextField label="Full name" value={name} onChange={(e) => setName(e.target.value)} error={nameError} maxLength={80} />
              <TextField label="Email" value={user.email} disabled readOnly hint="Your email cannot be changed." />
              <div><button className="btn btn-primary" disabled={savingName || name.trim() === user.fullName}>{savingName && <Loader2 size={16} className="spin" />} Save name</button></div>
            </form>
          </section>

          <section className="card stack">
            <h2>Change password</h2>
            <form className="stack" onSubmit={changePassword} noValidate>
              <PasswordField label="Current password" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} error={pwErrors.currentPassword} />
              <PasswordField label="New password" autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} error={pwErrors.newPassword} hint="At least 8 characters." />
              <PasswordField label="Confirm new password" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} error={pwErrors.confirm} />
              <div><button className="btn btn-primary" disabled={savingPw}>{savingPw && <Loader2 size={16} className="spin" />} Update password</button></div>
            </form>
          </section>
        </div>

        <div className="stack-lg">
          <section className="card stack">
            <h2>Appearance</h2>
            <div className="chips" role="group" aria-label="Theme">
              <button className="chip" aria-pressed={theme === 'dark'} onClick={() => setTheme('dark')}><Moon size={14} style={{ verticalAlign: '-2px' }} /> Dark</button>
              <button className="chip" aria-pressed={theme === 'light'} onClick={() => setTheme('light')}><Sun size={14} style={{ verticalAlign: '-2px' }} /> Light</button>
            </div>
            <small>Your theme is saved to your account and remembered on this device.</small>
          </section>

          <section className="card">
            <h2 style={{ marginBottom: 6 }}>Reminders</h2>
            <small>Shown as banners on your Dashboard when something needs attention.</small>
            <label className="switch">
              <span>Mission reminders<small style={{ display: 'block' }}>Missions due today or overdue</small></span>
              <input type="checkbox" checked={user.notifyTaskReminders} onChange={(e) => toggleNotify('notifyTaskReminders', e.target.checked)} />
            </label>
            <label className="switch">
              <span>Study reminders<small style={{ display: 'block' }}>Study sessions planned for today</small></span>
              <input type="checkbox" checked={user.notifyStudyReminders} onChange={(e) => toggleNotify('notifyStudyReminders', e.target.checked)} />
            </label>
          </section>

          <section className="card stack">
            <h2>Session</h2>
            <div><button className="btn btn-danger" onClick={signOut}><LogOut size={16} /> Log out</button></div>
          </section>
        </div>
      </div>
    </>
  );
}
