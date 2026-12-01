import { useState } from 'react';
import { Check, Copy, Loader2, Mail, Sparkles, Wand2 } from 'lucide-react';
import { aiApi } from '../services/endpoints';
import { getErrorMessage, getFieldErrors } from '../services/api';
import { useToast } from '../context/ToastContext';
import { PageHeader } from '../components/Feedback';
import { SelectField, TextArea, TextField } from '../components/Fields';
import { copyText } from '../utils/format';

const TONES = ['professional', 'formal', 'friendly', 'persuasive', 'apologetic', 'concise'];

export default function Bottle() {
  const toast = useToast();
  const [form, setForm] = useState({ recipient: '', subject: '', purpose: '', keyPoints: '', tone: 'professional' });
  const [draft, setDraft] = useState('');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState('');
  const [copied, setCopied] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const run = async (mode) => {
    if (!form.purpose.trim()) return setErrors({ purpose: 'Tell the AI what this email is for.' });
    if (mode !== 'generate' && !draft.trim()) {
      return toast.error(`Generate or paste a draft first, then ${mode} it.`);
    }
    setErrors({});
    setBusy(mode);
    try {
      const res = await aiApi.email({ ...form, mode, existingDraft: mode === 'generate' ? null : draft });
      setDraft(res.result);
    } catch (e) {
      setErrors(getFieldErrors(e));
      toast.error(getErrorMessage(e, 'Could not write the email.'));
    } finally {
      setBusy('');
    }
  };

  const copy = async () => {
    if (!draft) return;
    if (await copyText(draft)) {
      setCopied(true);
      toast.success('Email copied.');
      setTimeout(() => setCopied(false), 1600);
    } else toast.error('Could not copy.');
  };

  const Busy = ({ mode, children }) => (busy === mode ? <Loader2 size={16} className="spin" /> : children);

  return (
    <>
      <PageHeader
        eyebrow="Message in a Bottle"
        title="AI email writer"
        subtitle="Describe what you need and the AI writes the email. Then rewrite or improve it until it sounds right."
      />
      <div className="split">
        <form className="card stack" onSubmit={(e) => { e.preventDefault(); run('generate'); }} noValidate>
          <div className="grid-2">
            <TextField label="Recipient" value={form.recipient} onChange={set('recipient')} placeholder="e.g. Hiring manager" maxLength={160} />
            <SelectField label="Tone" value={form.tone} onChange={set('tone')} options={TONES.map((t) => ({ value: t, label: t[0].toUpperCase() + t.slice(1) }))} />
          </div>
          <TextField label="Subject" value={form.subject} onChange={set('subject')} placeholder="Optional. The AI can suggest one." maxLength={200} />
          <TextArea label="Purpose" value={form.purpose} onChange={set('purpose')} error={errors.purpose} placeholder="e.g. Apply for the web developer internship and ask about next steps" maxLength={1000} rows={3} />
          <TextArea label="Key points" value={form.keyPoints} onChange={set('keyPoints')} placeholder="One per line: skills, dates, links…" maxLength={2000} rows={4} />
          <button className="btn btn-primary" disabled={Boolean(busy)}>
            <Busy mode="generate"><Sparkles size={16} /></Busy> Generate email
          </button>
        </form>

        <div className="card stack result-box">
          <div className="card-head">
            <h2><Mail size={18} style={{ verticalAlign: '-3px' }} /> Your email</h2>
            <button className="btn btn-ghost btn-sm" onClick={copy} disabled={!draft}>
              {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <TextArea
            aria-label="Email draft"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Your email will appear here. You can also paste your own draft and use Rewrite or Improve."
            rows={14}
          />
          <div className="row">
            <button className="btn btn-ghost" onClick={() => run('rewrite')} disabled={Boolean(busy)}>
              <Busy mode="rewrite"><Wand2 size={16} /></Busy> Rewrite
            </button>
            <button className="btn btn-ghost" onClick={() => run('improve')} disabled={Boolean(busy)}>
              <Busy mode="improve"><Sparkles size={16} /></Busy> Improve
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
