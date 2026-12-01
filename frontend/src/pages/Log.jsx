import { useMemo, useState } from 'react';
import { BookOpen, Check, Loader2, Pencil, Plus, Sparkles, Trash2 } from 'lucide-react';
import useFetch from '../hooks/useFetch';
import { aiApi, studyApi } from '../services/endpoints';
import { getErrorMessage, getFieldErrors } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../components/ConfirmDialog';
import Modal from '../components/Modal';
import { EmptyState, ErrorState, PageHeader, SkeletonList } from '../components/Feedback';
import { TextArea, TextField } from '../components/Fields';
import { formatDate, formatDuration, todayISO } from '../utils/format';

const EMPTY = { subject: '', topic: '', date: todayISO(), startTime: '', durationMinutes: 60, notes: '' };

export default function Log() {
  const toast = useToast();
  const confirm = useConfirm();
  const { data, loading, error, reload } = useFetch(studyApi.list);
  const sessions = data || [];

  const [modal, setModal] = useState(null); // null | { id?, ...form }
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [ai, setAi] = useState({ subjects: '', startDate: todayISO(), days: 7, minutesPerDay: 120, goals: '' });
  const [aiErrors, setAiErrors] = useState({});
  const [aiBusy, setAiBusy] = useState(false);

  const done = sessions.filter((s) => s.completed).length;
  const percent = sessions.length ? Math.round((done * 100) / sessions.length) : 0;

  const grouped = useMemo(() => {
    const map = new Map();
    sessions.forEach((s) => {
      if (!map.has(s.date)) map.set(s.date, []);
      map.get(s.date).push(s);
    });
    return [...map.entries()];
  }, [sessions]);

  const openNew = () => {
    setErrors({});
    setModal({ ...EMPTY, date: todayISO() });
  };
  const openEdit = (s) => {
    setErrors({});
    setModal({ ...s, topic: s.topic || '', startTime: s.startTime || '', notes: s.notes || '' });
  };

  const payload = (m) => ({
    subject: m.subject.trim(),
    topic: m.topic?.trim() || null,
    date: m.date,
    startTime: m.startTime || null,
    durationMinutes: Number(m.durationMinutes),
    completed: Boolean(m.completed),
    notes: m.notes?.trim() || null,
  });

  const save = async (ev) => {
    ev.preventDefault();
    const e = {};
    if (!modal.subject.trim()) e.subject = 'Add a subject.';
    if (!modal.date) e.date = 'Pick a date.';
    const dur = Number(modal.durationMinutes);
    if (!(dur >= 5 && dur <= 720)) e.durationMinutes = 'Enter 5 to 720 minutes.';
    setErrors(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    try {
      if (modal.id) await studyApi.update(modal.id, payload(modal));
      else await studyApi.create(payload(modal));
      toast.success(modal.id ? 'Session updated.' : 'Session added.');
      setModal(null);
      reload();
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (s) => {
    try {
      await studyApi.update(s.id, payload({ ...s, completed: !s.completed }));
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const remove = async (s) => {
    const ok = await confirm({ title: 'Delete session?', message: `Remove "${s.subject}" on ${formatDate(s.date)}?`, confirmLabel: 'Delete', danger: true });
    if (!ok) return;
    try {
      await studyApi.remove(s.id);
      toast.success('Session deleted.');
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const generate = async (ev) => {
    ev.preventDefault();
    const e = {};
    if (!ai.subjects.trim()) e.subjects = 'List the subjects or topics to cover.';
    if (!(ai.days >= 1 && ai.days <= 60)) e.days = '1 to 60 days.';
    if (!(ai.minutesPerDay >= 15 && ai.minutesPerDay <= 600)) e.minutesPerDay = '15 to 600 minutes.';
    setAiErrors(e);
    if (Object.keys(e).length) return;
    setAiBusy(true);
    try {
      const created = await aiApi.studyPlan({ ...ai, days: Number(ai.days), minutesPerDay: Number(ai.minutesPerDay), goals: ai.goals || null });
      toast.success(`Added ${created.length} study sessions.`);
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not generate a timetable.'));
    } finally {
      setAiBusy(false);
    }
  };

  const setM = (k) => (e) => setModal((m) => ({ ...m, [k]: e.target.value }));
  const setA = (k) => (e) => setAi((a) => ({ ...a, [k]: e.target.value }));

  return (
    <>
      <PageHeader
        eyebrow="Captain's Log"
        title="Study planner"
        subtitle="Plan sessions by hand or let the AI build a timetable for you."
        actions={<button className="btn btn-primary" onClick={openNew}><Plus size={16} /> Add session</button>}
      />

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="row-between" style={{ marginBottom: 8 }}>
          <strong>Progress</strong>
          <small>{done} of {sessions.length} sessions completed · {percent}%</small>
        </div>
        <div className="progress" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}><div style={{ width: `${percent}%` }} /></div>
      </div>

      <div className="split">
        <div>
          {loading ? (
            <SkeletonList rows={4} />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : grouped.length === 0 ? (
            <div className="card"><EmptyState icon={BookOpen} title="Your log is empty" text="Add a session or generate an AI timetable." action={<button className="btn btn-primary" onClick={openNew}><Plus size={16} /> Add session</button>} /></div>
          ) : (
            grouped.map(([date, list]) => (
              <section className="day-group" key={date}>
                <h3>{formatDate(date)}{date === todayISO() ? ' · Today' : ''}</h3>
                {list.map((s) => (
                  <div className={`session ${s.completed ? 'done' : ''}`} key={s.id}>
                    <button className={`check ${s.completed ? 'on' : ''}`} onClick={() => toggle(s)} aria-label={s.completed ? `Mark ${s.subject} not done` : `Mark ${s.subject} done`} aria-pressed={s.completed}>
                      <Check size={15} />
                    </button>
                    <div className="grow">
                      <strong>{s.subject}</strong>
                      <small style={{ display: 'block' }}>{[s.topic, s.startTime, formatDuration(s.durationMinutes)].filter(Boolean).join(' · ')}</small>
                    </div>
                    <button className="icon-btn" onClick={() => openEdit(s)} aria-label={`Edit ${s.subject}`}><Pencil size={16} /></button>
                    <button className="icon-btn danger" onClick={() => remove(s)} aria-label={`Delete ${s.subject}`}><Trash2 size={16} /></button>
                  </div>
                ))}
              </section>
            ))
          )}
        </div>

        <form className="card stack" onSubmit={generate} noValidate>
          <h2><Sparkles size={18} style={{ verticalAlign: '-3px' }} /> AI timetable</h2>
          <p className="muted">Tell the AI what to study. It builds a schedule and saves it to your log.</p>
          <TextArea label="Subjects / topics" rows={3} value={ai.subjects} onChange={setA('subjects')} error={aiErrors.subjects} placeholder="e.g. Data Structures, Spring Boot, DBMS" maxLength={1000} />
          <div className="grid-3">
            <TextField label="Start date" type="date" value={ai.startDate} onChange={setA('startDate')} />
            <TextField label="Days" type="number" min={1} max={60} value={ai.days} onChange={setA('days')} error={aiErrors.days} />
            <TextField label="Min / day" type="number" min={15} max={600} step={15} value={ai.minutesPerDay} onChange={setA('minutesPerDay')} error={aiErrors.minutesPerDay} />
          </div>
          <TextField label="Goal (optional)" value={ai.goals} onChange={setA('goals')} placeholder="e.g. Ready for my semester exam" maxLength={500} />
          <button className="btn btn-primary" disabled={aiBusy}>
            {aiBusy ? <Loader2 size={16} className="spin" /> : <Sparkles size={16} />} Generate timetable
          </button>
        </form>
      </div>

      <Modal
        open={Boolean(modal)}
        onClose={() => setModal(null)}
        title={modal?.id ? 'Edit session' : 'Add session'}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
            <button className="btn btn-primary" form="session-form" disabled={saving}>{saving && <Loader2 size={16} className="spin" />} Save</button>
          </>
        }
      >
        {modal && (
          <form id="session-form" className="stack" onSubmit={save} noValidate>
            <TextField label="Subject" value={modal.subject} onChange={setM('subject')} error={errors.subject} maxLength={120} />
            <TextField label="Topic" value={modal.topic} onChange={setM('topic')} maxLength={200} />
            <div className="grid-3">
              <TextField label="Date" type="date" value={modal.date} onChange={setM('date')} error={errors.date} />
              <TextField label="Start time" type="time" value={modal.startTime} onChange={setM('startTime')} error={errors.startTime} />
              <TextField label="Minutes" type="number" min={5} max={720} value={modal.durationMinutes} onChange={setM('durationMinutes')} error={errors.durationMinutes} />
            </div>
            <TextArea label="Notes" rows={3} value={modal.notes} onChange={setM('notes')} maxLength={1000} />
          </form>
        )}
      </Modal>
    </>
  );
}
