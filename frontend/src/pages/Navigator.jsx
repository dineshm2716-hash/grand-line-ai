import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Check, Compass, Copy, History, Plus, RefreshCw, Send } from 'lucide-react';
import { aiApi, conversationApi } from '../services/endpoints';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../components/ConfirmDialog';
import { PageHeader, Spinner } from '../components/Feedback';
import { CharacterSlot } from '../components/PirateArt';
import Markdown from '../components/Markdown';
import ConversationList from '../components/ConversationList';
import { copyText } from '../utils/format';

const SUGGESTIONS = [
  'Explain how JWT authentication works in Spring Boot',
  'Give me a 5-day plan to learn React hooks',
  'Help me prepare for a web developer internship interview',
  'Write a short, polite follow-up message after an interview',
];

export default function Navigator() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const confirm = useConfirm();

  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loadingConv, setLoadingConv] = useState(false);
  const [sending, setSending] = useState(false);
  const [input, setInput] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const scrollRef = useRef(null);
  const skipLoadFor = useRef(null);

  const refreshList = useCallback(() => {
    conversationApi.list().then(setConversations).catch(() => {});
  }, []);

  useEffect(refreshList, [refreshList]);

  // Load the open conversation
  useEffect(() => {
    if (!id) {
      setMessages([]);
      return;
    }
    if (skipLoadFor.current === id) {
      skipLoadFor.current = null; // we just created it and already have its messages
      return;
    }
    let cancelled = false;
    setLoadingConv(true);
    conversationApi
      .get(id)
      .then((d) => !cancelled && setMessages(d.messages))
      .catch((e) => {
        if (cancelled) return;
        toast.error(getErrorMessage(e, 'Could not open that conversation.'));
        navigate('/navigator', { replace: true });
      })
      .finally(() => !cancelled && setLoadingConv(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, sending]);

  const send = async (text, regenerate = false) => {
    const content = (text ?? input).trim();
    if ((!content && !regenerate) || sending) return;
    setSending(true);
    const tempId = `tmp-${Date.now()}`;
    if (!regenerate) {
      setMessages((m) => [...m, { id: tempId, role: 'user', content }]);
      setInput('');
    } else {
      setMessages((m) => (m[m.length - 1]?.role === 'model' ? m.slice(0, -1) : m));
    }
    try {
      const res = await aiApi.chat({ conversationId: id || null, message: regenerate ? 'regenerate' : content, regenerate });
      setMessages((m) => {
        const base = regenerate ? m : m.map((x) => (x.id === tempId ? res.userMessage : x));
        return [...base, res.reply];
      });
      if (!id) {
        skipLoadFor.current = res.conversation.id;
        navigate(`/navigator/${res.conversation.id}`, { replace: true });
      }
      refreshList();
    } catch (e) {
      toast.error(getErrorMessage(e, 'The Navigator could not answer.'));
      if (!regenerate) {
        setMessages((m) => m.filter((x) => x.id !== tempId));
        setInput(content);
      }
    } finally {
      setSending(false);
    }
  };

  const copy = async (m) => {
    if (await copyText(m.content)) {
      setCopiedId(m.id);
      setTimeout(() => setCopiedId(null), 1600);
    } else toast.error('Could not copy.');
  };

  const rename = async (c, title) => {
    try {
      await conversationApi.rename(c.id, title);
      refreshList();
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  const remove = async (c) => {
    const ok = await confirm({
      title: 'Delete conversation?',
      message: `"${c.title}" and all its messages will be permanently deleted.`,
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await conversationApi.remove(c.id);
      toast.success('Conversation deleted.');
      if (c.id === id) navigate('/navigator');
      refreshList();
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  const lastModelId = [...messages].reverse().find((m) => m.role === 'model')?.id;

  return (
    <>
      <PageHeader
        eyebrow="AI Navigator"
        title="Ask your first mate"
        actions={
          <>
            <button className="btn btn-ghost only-mobile" onClick={() => setShowHistory((s) => !s)}>
              <History size={16} /> History
            </button>
            <button className="btn btn-primary" onClick={() => navigate('/navigator')}>
              <Plus size={16} /> New conversation
            </button>
          </>
        }
      />
      <div className="chat-layout">
        <aside className={`chat-side card ${showHistory ? 'show' : ''}`} aria-label="Conversation history">
          <h3>History</h3>
          <div className="scroll-y">
            {conversations.length === 0 ? (
              <p className="muted">No conversations yet.</p>
            ) : (
              <ConversationList
                items={conversations}
                activeId={id}
                onOpen={(c) => {
                  setShowHistory(false);
                  navigate(`/navigator/${c.id}`);
                }}
                onRename={rename}
                onDelete={remove}
              />
            )}
          </div>
        </aside>

        <section className="chat-main card" aria-label="Chat">
          <div className="chat-scroll" ref={scrollRef} aria-live="polite">
            {loadingConv && <Spinner block label="Opening conversation…" />}
            {!loadingConv && messages.length === 0 && (
              <div className="empty">
                <CharacterSlot name="navigator" alt="Navigator illustration" fallback="compass" size={170} />
                <h2>Where to, Captain?</h2>
                <p className="muted">Ask anything, or try one of these:</p>
                <div className="suggestions">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} className="suggestion" onClick={() => send(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m) => (
              <div key={m.id} className={`msg ${m.role}`}>
                {m.role === 'model' && (
                  <div className="bot-avatar" aria-hidden="true">
                    <Compass size={17} />
                  </div>
                )}
                <div className="bubble">
                  {m.role === 'model' ? <Markdown>{m.content}</Markdown> : m.content}
                  {m.role === 'model' && (
                    <div className="msg-actions">
                      <button className="btn btn-ghost btn-sm" onClick={() => copy(m)}>
                        {copiedId === m.id ? <Check size={14} /> : <Copy size={14} />} {copiedId === m.id ? 'Copied' : 'Copy'}
                      </button>
                      {m.id === lastModelId && (
                        <button className="btn btn-ghost btn-sm" onClick={() => send('', true)} disabled={sending}>
                          <RefreshCw size={14} /> Regenerate
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {sending && (
              <div className="msg model">
                <div className="bot-avatar" aria-hidden="true"><Compass size={17} /></div>
                <div className="bubble" aria-label="The Navigator is typing">
                  <span className="typing"><i /><i /><i /></span>
                </div>
              </div>
            )}
          </div>
          <form
            className="composer"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <textarea
              className="input"
              rows={1}
              value={input}
              maxLength={8000}
              placeholder="Message the Navigator…  (Enter to send, Shift+Enter for a new line)"
              aria-label="Message"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
            />
            <button className="btn btn-primary" disabled={sending || !input.trim()} aria-label="Send message">
              <Send size={16} /> Send
            </button>
          </form>
        </section>
      </div>
    </>
  );
}
