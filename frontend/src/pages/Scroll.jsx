import { useState } from 'react';
import { Check, Copy, Loader2, ScrollText } from 'lucide-react';
import { aiApi } from '../services/endpoints';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { EmptyState, PageHeader } from '../components/Feedback';
import { TextArea } from '../components/Fields';
import Markdown from '../components/Markdown';
import { copyText } from '../utils/format';

const MODES = [
  { id: 'short', label: 'Short' },
  { id: 'medium', label: 'Medium' },
  { id: 'detailed', label: 'Detailed' },
  { id: 'bullets', label: 'Bullet points' },
  { id: 'keypoints', label: 'Key points' },
  { id: 'simple', label: 'Simple English' },
];
const MAX = 30000;

export default function Scroll() {
  const toast = useToast();
  const [text, setText] = useState('');
  const [mode, setMode] = useState('medium');
  const [result, setResult] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  const run = async () => {
    if (!text.trim()) return setError('Paste some text to summarize.');
    setError('');
    setBusy(true);
    try {
      const res = await aiApi.summarize({ text, mode });
      setResult(res.result);
    } catch (e) {
      toast.error(getErrorMessage(e, 'Could not summarize.'));
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    if (await copyText(result)) {
      setCopied(true);
      toast.success('Copied to clipboard.');
      setTimeout(() => setCopied(false), 1600);
    } else toast.error('Could not copy.');
  };

  return (
    <>
      <PageHeader eyebrow="Knowledge Scroll" title="AI summarizer" subtitle="Paste text and choose how you want it summarized." />
      <div className="split">
        <div className="card stack">
          <TextArea
            label="Your text"
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, MAX))}
            error={error}
            rows={14}
            placeholder="Paste an article, notes or any long text…"
            hint={`${words.toLocaleString()} words · ${text.length.toLocaleString()}/${MAX.toLocaleString()} characters`}
          />
          <div>
            <div className="label" id="mode-label" style={{ marginBottom: 8 }}>Summary style</div>
            <div className="chips" role="group" aria-labelledby="mode-label">
              {MODES.map((m) => (
                <button key={m.id} type="button" className="chip" aria-pressed={mode === m.id} onClick={() => setMode(m.id)}>
                  {m.label}
                </button>
              ))}
            </div>
          </div>
          <div className="row">
            <button className="btn btn-primary" onClick={run} disabled={busy}>
              {busy ? <Loader2 size={16} className="spin" /> : <ScrollText size={16} />} Summarize
            </button>
            {text && (
              <button className="btn btn-ghost" onClick={() => { setText(''); setResult(''); }} disabled={busy}>
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="card result-box">
          <div className="card-head">
            <h2>Result</h2>
            <button className="btn btn-ghost btn-sm" onClick={copy} disabled={!result}>
              {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          {busy ? (
            <div className="spinner-block"><Loader2 className="spin" size={26} /><span>Reading the scroll…</span></div>
          ) : result ? (
            <Markdown>{result}</Markdown>
          ) : (
            <EmptyState icon={ScrollText} title="Nothing here yet" text="Your summary will appear here." />
          )}
        </div>
      </div>
    </>
  );
}
