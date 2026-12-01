import { useState } from 'react';
import { Check, MessageSquare, Pencil, Trash2, X } from 'lucide-react';
import { formatRelative } from '../utils/format';

/** Shared by AI Navigator (side panel) and Adventure Records (full page). */
export default function ConversationList({ items, activeId, onOpen, onRename, onDelete, showDate }) {
  const [editing, setEditing] = useState(null);
  const [title, setTitle] = useState('');

  const start = (c) => {
    setEditing(c.id);
    setTitle(c.title);
  };
  const save = async (c) => {
    const t = title.trim();
    if (t && t !== c.title) await onRename(c, t);
    setEditing(null);
  };

  return (
    <ul>
      {items.map((c) => (
        <li key={c.id}>
          <div className={`conv-item ${c.id === activeId ? 'active' : ''}`}>
            {editing === c.id ? (
              <>
                <input
                  className="input"
                  value={title}
                  maxLength={120}
                  autoFocus
                  aria-label="Conversation title"
                  onChange={(e) => setTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') save(c);
                    if (e.key === 'Escape') setEditing(null);
                  }}
                />
                <button className="icon-btn" onClick={() => save(c)} aria-label="Save title"><Check size={16} /></button>
                <button className="icon-btn" onClick={() => setEditing(null)} aria-label="Cancel rename"><X size={16} /></button>
              </>
            ) : (
              <>
                <MessageSquare size={16} className="accent-text" aria-hidden="true" style={{ flex: 'none' }} />
                <button className="grow" onClick={() => onOpen(c)} title={c.title}>
                  <strong>{c.title}</strong>
                  {showDate && <small>{formatRelative(c.updatedAt)}</small>}
                </button>
                <button className="icon-btn" onClick={() => start(c)} aria-label={`Rename ${c.title}`}><Pencil size={15} /></button>
                <button className="icon-btn danger" onClick={() => onDelete(c)} aria-label={`Delete ${c.title}`}><Trash2 size={15} /></button>
              </>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
