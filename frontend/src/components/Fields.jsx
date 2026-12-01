import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export function Field({ label, error, hint, children, htmlFor }) {
  return (
    <div className="field">
      {label && (
        <label className="label" htmlFor={htmlFor}>
          {label}
        </label>
      )}
      {children}
      {hint && !error && <div className="hint">{hint}</div>}
      {error && (
        <div className="error-text" role="alert">
          {error}
        </div>
      )}
    </div>
  );
}

export function TextField({ label, error, hint, ...props }) {
  const id = useId();
  return (
    <Field label={label} error={error} hint={hint} htmlFor={id}>
      <input id={id} className={`input ${error ? 'has-error' : ''}`} aria-invalid={Boolean(error)} {...props} />
    </Field>
  );
}

export function PasswordField({ label, error, hint, ...props }) {
  const id = useId();
  const [show, setShow] = useState(false);
  return (
    <Field label={label} error={error} hint={hint} htmlFor={id}>
      <div className="input-wrap">
        <input
          id={id}
          className={`input ${error ? 'has-error' : ''}`}
          type={show ? 'text' : 'password'}
          aria-invalid={Boolean(error)}
          {...props}
        />
        <button
          type="button"
          className="icon-btn input-affix"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? 'Hide password' : 'Show password'}
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </Field>
  );
}

export function TextArea({ label, error, hint, className = '', ...props }) {
  const id = useId();
  return (
    <Field label={label} error={error} hint={hint} htmlFor={id}>
      <textarea id={id} {...props} className={`input textarea ${className} ${error ? 'has-error' : ''}`} aria-invalid={Boolean(error)} />
    </Field>
  );
}

export function SelectField({ label, error, hint, options, ...props }) {
  const id = useId();
  return (
    <Field label={label} error={error} hint={hint} htmlFor={id}>
      <select id={id} className={`input ${error ? 'has-error' : ''}`} {...props}>
        {options.map((o) => (
          <option key={o.value ?? o} value={o.value ?? o}>
            {o.label ?? o}
          </option>
        ))}
      </select>
    </Field>
  );
}
