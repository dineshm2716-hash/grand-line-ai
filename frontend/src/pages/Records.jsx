import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Archive, Plus, Search } from 'lucide-react';
import { conversationApi } from '../services/endpoints';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../components/ConfirmDialog';
import { EmptyState, ErrorState, PageHeader, SkeletonList } from '../components/Feedback';
import ConversationList from '../components/ConversationList';

export default function Records() {
  const navigate = useNavigate();
  const toast = useToast();
  const confirm = useConfirm();
  const [q, setQ] = useState('');
  const [debounced, setDebounced] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebounced(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q]);

  const load = () => {
    setLoading(true);
    setError('');
    return conversationApi
      .list(debounced)
      .then(setItems)
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const rename = async (c, title) => {
    try {
      await conversationApi.rename(c.id, title);
      toast.success('Record renamed.');
      load();
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  const remove = async (c) => {
    const ok = await confirm({
      title: 'Delete this record?',
      message: `"${c.title}" and all its messages will be permanently deleted.`,
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await conversationApi.remove(c.id);
      toast.success('Record deleted.');
      load();
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Adventure Records"
        title="Your voyages"
        subtitle="Every conversation you have had with the Navigator."
        actions={
          <button className="btn btn-primary" onClick={() => navigate('/navigator')}>
            <Plus size={16} /> New conversation
          </button>
        }
      />
      <div className="toolbar">
        <div className="search">
          <Search size={16} aria-hidden="true" />
          <input className="input" type="search" placeholder="Search conversations by title…" aria-label="Search conversations" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      <div className="card">
        {loading ? (
          <SkeletonList rows={5} />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Archive}
            title={debounced ? 'No records match' : 'No records yet'}
            text={debounced ? 'Try a different search.' : 'Start a conversation with the Navigator and it will be logged here.'}
          />
        ) : (
          <ConversationList items={items} showDate onOpen={(c) => navigate(`/navigator/${c.id}`)} onRename={rename} onDelete={remove} />
        )}
      </div>
    </>
  );
}
