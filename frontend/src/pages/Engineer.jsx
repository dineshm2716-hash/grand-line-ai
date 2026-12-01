import { useState } from 'react';
import { Check, Copy, Loader2, ShieldCheck, Wrench } from 'lucide-react';
import { aiApi } from '../services/endpoints';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { EmptyState, PageHeader } from '../components/Feedback';
import { SelectField, TextArea } from '../components/Fields';
import Markdown from '../components/Markdown';
import { copyText } from '../utils/format';

const LANGS = ['Java', 'Python', 'JavaScript', 'SQL', 'HTML', 'CSS'];
const ACTIONS = [
  { value: 'explain', label: 'Explain code', placeholder: 'Paste the code you want explained…' },
  { value: 'debug', label: 'Debug code', placeholder: 'Paste the code and, if you can, the error message…' },
  { value: 'generate', label: 'Generate code', placeholder: 'Describe what the code should do…' },
  { value: 'optimize', label: 'Optimize code', placeholder: 'Paste the code to optimize…' },
  { value: 'convert', label: 'Convert code', placeholder: 'Paste the code to convert…' },
  { value: 'tests', label: 'Generate test cases', placeholder: 'Paste the code to write tests for…' },
];

export default function Engineer() {
  const toast = useToast();
  const [language, setLanguage] = useState('Java');
  const [action, setAction] = useState('explain');
  const [target, setTarget] = useState('Python');
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const current = ACTIONS.find((a) => a.value === action);

  const run = async () => {
    if (!input.trim()) return setError('Paste some code or a description first.');
    if (action === 'convert' && target === language) return setError('Choose a different target language.');
    setError('');
    setBusy(true);
    try {
      const res = await aiApi.code({
        language,
        action,
        input,
        targetLanguage: action === 'convert' ? target : null,
      });
      setResult(res.result);
    } catch (e) {
      toast.error(getErrorMessage(e, 'The Engineer could not help this time.'));
    } finally {
      setBusy(false);
    }
  };

  const copyAll = async () => {
    if (await copyText(result)) {
      setCopied(true);
      toast.success('Copied.');
      setTimeout(() => setCopied(false), 1600);
    } else toast.error('Could not copy.');
  };

  return (
    <>
      <PageHeader
        eyebrow="Ship's Engineer"
        title="AI code assistant"
        subtitle="Explain, debug, generate, optimize, convert and test code."
        actions={
          <span className="badge" title="Submitted code is only sent to the AI as text.">
            <ShieldCheck size={14} /> Code is never executed
          </span>
        }
      />
      <div className="split">
        <div className="card stack">
          <div className="grid-2">
            <SelectField label="Language" value={language} onChange={(e) => setLanguage(e.target.value)} options={LANGS} />
            <SelectField label="What do you need?" value={action} onChange={(e) => setAction(e.target.value)} options={ACTIONS} />
          </div>
          {action === 'convert' && (
            <SelectField label="Convert to" value={target} onChange={(e) => setTarget(e.target.value)} options={LANGS.filter((l) => l !== language)} />
          )}
          <TextArea
            label={action === 'generate' ? 'Request' : 'Code'}
            className="mono"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            error={error}
            rows={16}
            maxLength={20000}
            spellCheck={false}
            placeholder={current.placeholder}
          />
          <button className="btn btn-primary" onClick={run} disabled={busy}>
            {busy ? <Loader2 size={16} className="spin" /> : <Wrench size={16} />} {current.label}
          </button>
        </div>

        <div className="card result-box">
          <div className="card-head">
            <h2>Result</h2>
            <button className="btn btn-ghost btn-sm" onClick={copyAll} disabled={!result}>
              {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy all'}
            </button>
          </div>
          {busy ? (
            <div className="spinner-block"><Loader2 className="spin" size={26} /><span>Working in the engine room…</span></div>
          ) : result ? (
            <Markdown>{result}</Markdown>
          ) : (
            <EmptyState icon={Wrench} title="Nothing here yet" text="Choose an action, add your code and the answer appears here." />
          )}
        </div>
      </div>
    </>
  );
}
