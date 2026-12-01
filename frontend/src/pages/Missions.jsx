import { useMemo, useState } from 'react';
import { Check, Flag, Loader2, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import useFetch from '../hooks/useFetch';
import { taskApi } from '../services/endpoints';
import { getErrorMessage, getFieldErrors } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../components/ConfirmDialog';
import Modal from '../components/Modal';
import { EmptyState, ErrorState, PageHeader, SkeletonList } from '../components/Feedback';
import { SelectField, TextArea, TextField } from '../components/Fields';
import { formatDate, todayISO } from '../utils/format';

const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];
const STATUSES = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'IN_PROGRESS', label: 'In progress' },
  { value: 'COMPLETED', label: 'Completed' },
];
const cap = (s) => s[0] + s.slice(1).toLowerCase();
const EMPTY = { title: '', description: '', priority: 'MEDIUM', status: 'PENDING', dueDate: '' };

export default function Missions() {
  const toast = useToast();
  const confirm = useConfirm();
  const { data, loading, error, reload } = useFetch(taskApi.list);
  const tasks = data || [];

  const [q, setQ] = useState('');
  const [fStatus, setFStatus] = useState('ALL');
  const [fPriority, setFPriority] = useState('ALL');
  const [modal, setModal] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const done = tasks.filter((t) => t.status === 'COMPLETED').length;
  const percent = tasks.length ? Math.round((done * 100) / tasks.length) : 0;
  const today = todayISO();

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return tasks.filter(
      (t) =>
        (fStatus === 'ALL' || t.status === fStatus) &&
        (fPriority === 'ALL' || t.priority === fPriority) &&
        (!needle || t.title.toLowerCase().includes(needle) || (t.description || '').toLowerCase().includes(needle))
    );
  }, [tasks, q, fStatus, fPriority]);

  const body = (t) => ({
    title: t.title.trim(),
    description: t.description?.trim() || null,
    priority: t.priority,
    status: t.status,
    dueDate: t.dueDate || null,
  });

  const openNew = () => { setErrors({}); setModal({ ...EMPTY }); };
  const openEdit = (t) => { setErrors({}); setModal({ ...t, description: t.description || '', dueDate: t.dueDate || '' }); };

  const save = async (ev) => {
    ev.preventDefault();
    if (!modal.title.trim()) return setErrors({ title: 'Give the mission a title.' });
    setSaving(true);
    try {
      if (modal.id) await taskApi.update(modal.id, body(modal));
      else await taskApi.create(body(modal));
      toast.success(modal.id ? 'Mission updated.' : 'Mission created.');
      setModal(null);
      reload();
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const setStatus = async (t, status) => {
    try {
      await taskApi.update(t.id, body({ ...t, status }));
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const remove = async (t) => {
    const ok = await confirm({ title: 'Delete mission?', message: `"${t.title}" will be permanently deleted.`, confirmLabel: 'Delete', danger: true });
    if (!ok) return;
    try {
      await taskApi.remove(t.id);
      toast.success('Mission deleted.');
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const setM = (k) => (e) => setModal((m) => ({ ...m, [k]: e.target.value }));

  return (
    <>
      <PageHeader
        eyebrow="Crew Missions"
        title="Task manager"
        subtitle="Create missions, set priorities and due dates, and track what is done."
        actions={<button className="btn btn-primary" onClick={openNew}><Plus size={16} /> New mission</button>}
      />

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="row-between" style={{ marginBottom: 8 }}>
          <strong>Completion</strong>
          <small>{done} of {tasks.length} completed · {percent}%</small>
        </div>
        <div className="progress" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}><div style={{ width: `${percent}%` }} /></div>
      </div>

      <div className="toolbar">
        <div className="search">
          <Search size={16} aria-hidden="true" />
          <input className="input" type="search" placeholder="Search missions…" aria-label="Search missions" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="input" aria-label="Filter by status" value={fStatus} onChange={(e) => setFStatus(e.target.value)}>
          <option value="ALL">All statuses</option>
          {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <select className="input" aria-label="Filter by priority" value={fPriority} onChange={(e) => setFPriority(e.target.value)}>
          <option value="ALL">All priorities</option>
          {PRIORITIES.map((p) => <option key={p} value={p}>{cap(p)}</option>)}
        </select>
      </div>

      {loading ? (
        <SkeletonList rows={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : tasks.length === 0 ? (
        <div className="card"><EmptyState icon={Flag} title="No missions yet" text="Create your first mission to get started." action={<button className="btn btn-primary" onClick={openNew}><Plus size={16} /> New mission</button>} /></div>
      ) : filtered.length === 0 ? (
        <div className="card"><EmptyState icon={Search} title="No missions match" text="Try changing the search or filters." /></div>
      ) : (
        filtered.map((t) => {
          const overdue = t.dueDate && t.dueDate < today && t.status !== 'COMPLETED';
          return (
            <div className={`task ${t.status === 'COMPLETED' ? 'done' : ''}`} key={t.id}>
              <button className={`check ${t.status === 'COMPLETED' ? 'on' : ''}`} onClick={() => setStatus(t, t.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED')} aria-pressed={t.status === 'COMPLETED'} aria-label={t.status === 'COMPLETED' ? `Reopen ${t.title}` : `Complete ${t.title}`}>
                <Check size={15} />
              </button>
              <div className="grow">
                <div className="task-title">{t.title}</div>
                {t.description && <small style={{ display: 'block', marginTop: 2 }}>{t.description}</small>}
                <div className="task-meta">
                  <span className={`badge ${t.priority}`}>{cap(t.priority)}</span>
                  <span className={`badge ${t.status}`}>{STATUSES.find((s) => s.value === t.status)?.label}</span>
                  {t.dueDate && <span className={`badge ${overdue ? 'overdue' : ''}`}>{overdue ? 'Overdue · ' : 'Due '}{formatDate(t.dueDate)}</span>}
                </div>
              </div>
              <select className="input" style={{ width: 'auto' }} aria-label={`Status of ${t.title}`} value={t.status} onChange={(e) => setStatus(t, e.target.value)}>
                {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
              <button className="icon-btn" onClick={() => openEdit(t)} aria-label={`Edit ${t.title}`}><Pencil size={16} /></button>
              <button className="icon-btn danger" onClick={() => remove(t)} aria-label={`Delete ${t.title}`}><Trash2 size={16} /></button>
            </div>
          );
        })
      )}

      <Modal
        open={Boolean(modal)}
        onClose={() => setModal(null)}
        title={modal?.id ? 'Edit mission' : 'New mission'}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
            <button className="btn btn-primary" form="task-form" disabled={saving}>{saving && <Loader2 size={16} className="spin" />} Save</button>
          </>
        }
      >
        {modal && (
          <form id="task-form" className="stack" onSubmit={save} noValidate>
            <TextField label="Title" value={modal.title} onChange={setM('title')} error={errors.title} maxLength={160} />
            <TextArea label="Description" rows={3} value={modal.description} onChange={setM('description')} maxLength={2000} />
            <div className="grid-3">
              <SelectField label="Priority" value={modal.priority} onChange={setM('priority')} options={PRIORITIES.map((p) => ({ value: p, label: cap(p) }))} />
              <SelectField label="Status" value={modal.status} onChange={setM('status')} options={STATUSES} />
              <TextField label="Due date" type="date" value={modal.dueDate} onChange={setM('dueDate')} />
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
