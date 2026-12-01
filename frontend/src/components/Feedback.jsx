import { AlertTriangle, Loader2 } from 'lucide-react';

export function Spinner({ label = 'Loading…', block }) {
  return (
    <div className={block ? 'spinner-block' : 'spinner-inline'} role="status">
      <Loader2 className="spin" size={block ? 28 : 16} aria-hidden="true" />
      <span className={block ? '' : 'sr-only'}>{label}</span>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="empty">
      {Icon && (
        <div className="empty-icon">
          <Icon size={26} aria-hidden="true" />
        </div>
      )}
      <h3>{title}</h3>
      {text && <p className="muted">{text}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="empty error-state" role="alert">
      <div className="empty-icon danger">
        <AlertTriangle size={26} aria-hidden="true" />
      </div>
      <h3>Rough seas</h3>
      <p className="muted">{message}</p>
      {onRetry && (
        <button className="btn btn-primary" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function SkeletonList({ rows = 4 }) {
  return (
    <div className="stack" aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton" />
      ))}
    </div>
  );
}

export function PageHeader({ eyebrow, title, subtitle, actions }) {
  return (
    <header className="page-head">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </header>
  );
}
