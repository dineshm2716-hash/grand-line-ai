import { Link } from 'react-router-dom';
import {
  AlertTriangle, Anchor, Archive, BookOpen, CheckCircle2, Clock, Compass, Flag, ListChecks, Mail, MessageSquare,
  ScrollText, Wrench,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import useFetch from '../hooks/useFetch';
import { dashboardApi } from '../services/endpoints';
import { ErrorState, SkeletonList } from '../components/Feedback';
import { CharacterSlot } from '../components/PirateArt';
import { formatDate, formatDuration, formatRelative, todayISO } from '../utils/format';

const MAP_NODES = [
  { to: '/navigator', label: 'AI Navigator', icon: Compass, x: 12, y: 62 },
  { to: '/bottle', label: 'Message in a Bottle', icon: Mail, x: 28, y: 28 },
  { to: '/scroll', label: 'Knowledge Scroll', icon: ScrollText, x: 45, y: 66 },
  { to: '/log', label: "Captain's Log", icon: BookOpen, x: 60, y: 26 },
  { to: '/missions', label: 'Crew Missions', icon: ListChecks, x: 74, y: 64 },
  { to: '/engineer', label: "Ship's Engineer", icon: Wrench, x: 88, y: 30 },
];

const QUICK = [
  { to: '/navigator', icon: Compass, title: 'Ask the Navigator', text: 'Start a new AI chat' },
  { to: '/bottle', icon: Mail, title: 'Write an email', text: 'Draft in seconds' },
  { to: '/scroll', icon: ScrollText, title: 'Summarize text', text: 'Short, bullets, simple' },
  { to: '/log', icon: BookOpen, title: 'Plan your study', text: 'AI timetables' },
  { to: '/missions', icon: Flag, title: 'Add a mission', text: 'Track your tasks' },
  { to: '/engineer', icon: Wrench, title: 'Fix some code', text: 'Explain, debug, test' },
];

function MapBackdrop() {
  return (
    <svg className="map-bg" viewBox="0 0 160 70" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <pattern id="grid" width="8" height="8" patternUnits="userSpaceOnUse">
          <path d="M8 0H0V8" fill="none" stroke="var(--gold)" strokeWidth="0.15" opacity="0.5" />
        </pattern>
      </defs>
      <rect width="160" height="70" fill="url(#grid)" />
      <path d="M12 44 C30 18 48 52 66 30 S100 52 118 24 S146 40 154 20" fill="none" stroke="var(--red)" strokeWidth="0.7" strokeDasharray="2 2" />
      <path d="M4 66 Q20 60 36 66 T68 66 T100 66 T132 66 T164 66" fill="none" stroke="var(--gold)" strokeWidth="0.5" opacity="0.6" />
      <g fill="var(--gold)" opacity="0.25">
        <ellipse cx="20" cy="44" rx="11" ry="6" /><ellipse cx="45" cy="20" rx="8" ry="5" /><ellipse cx="72" cy="46" rx="12" ry="6" />
        <ellipse cx="96" cy="18" rx="9" ry="5" /><ellipse cx="119" cy="44" rx="11" ry="6" /><ellipse cx="141" cy="22" rx="9" ry="5" />
      </g>
    </svg>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch(dashboardApi.get);
  const first = user?.fullName?.split(' ')[0] || 'Captain';
  const today = todayISO();

  const overdue = data?.todaysMissions?.filter((t) => t.dueDate && t.dueDate < today) || [];
  const sessionsToday = data?.upcomingSessions?.filter((s) => s.date === today) || [];

  return (
    <>
      <section className="hero">
        <div className="stack">
          <div className="eyebrow">Captain {first}</div>
          <h1>Welcome aboard, Captain!</h1>
          <p className="muted">Your deck is ready. Pick a heading on the map below or jump into a feature.</p>
          <div className="row">
            <Link to="/navigator" className="btn btn-primary">
              <Compass size={16} /> New voyage
            </Link>
            <Link to="/missions" className="btn btn-ghost">
              <Flag size={16} /> Add mission
            </Link>
          </div>
        </div>
        <div className="hero-art">
          <CharacterSlot name="captain" alt="Captain illustration" fallback="ship" size={260} />
        </div>
      </section>

      {loading && <SkeletonList rows={5} />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {data && (
        <>
          {user?.notifyTaskReminders && overdue.length > 0 && (
            <div className="reminder" role="status">
              <AlertTriangle size={18} className="accent-text" />
              <span>
                {overdue.length} mission{overdue.length > 1 ? 's are' : ' is'} due today or overdue.{' '}
                <Link to="/missions">Review missions</Link>
              </span>
            </div>
          )}
          {user?.notifyStudyReminders && sessionsToday.length > 0 && (
            <div className="reminder" role="status">
              <Clock size={18} className="accent-text" />
              <span>
                {sessionsToday.length} study session{sessionsToday.length > 1 ? 's' : ''} planned today.{' '}
                <Link to="/log">Open Captain&apos;s Log</Link>
              </span>
            </div>
          )}

          <div className="stats">
            <div className="card stat">
              <div className="stat-icon"><MessageSquare size={22} /></div>
              <div><strong>{data.totalConversations}</strong><small>Conversations</small></div>
            </div>
            <div className="card stat">
              <div className="stat-icon"><Clock size={22} /></div>
              <div><strong>{data.pendingTasks + data.inProgressTasks}</strong><small>Pending tasks</small></div>
            </div>
            <div className="card stat">
              <div className="stat-icon"><CheckCircle2 size={22} /></div>
              <div><strong>{data.completedTasks}</strong><small>Completed tasks</small></div>
            </div>
            <div className="card stat">
              <div className="stat-icon"><BookOpen size={22} /></div>
              <div style={{ flex: 1 }}>
                <strong>{data.studyProgress.percent}%</strong>
                <small>
                  Study progress ({data.studyProgress.completed}/{data.studyProgress.total})
                </small>
              </div>
            </div>
          </div>

          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-head">
              <h2>Grand Line chart</h2>
              <small>Tap an island to set sail</small>
            </div>
            <div className="chart-map">
              <MapBackdrop />
              {MAP_NODES.map(({ to, label, icon: Icon, x, y }) => (
                <Link key={to} to={to} className="map-node" style={{ left: `${x}%`, top: `${y}%` }}>
                  <div className="pin"><Icon size={18} /></div>
                  <span>{label}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="dash-grid">
            <div className="dash-col">
              <div className="card">
                <div className="card-head"><h2>Quick access</h2></div>
                <div className="quick-grid">
                  {QUICK.map(({ to, icon: Icon, title, text }) => (
                    <Link key={to + title} to={to} className="quick">
                      <Icon size={20} />
                      <strong>{title}</strong>
                      <span>{text}</span>
                    </Link>
                  ))}
                </div>
              </div>
              <div className="card">
                <div className="card-head">
                  <h2>Today&apos;s missions</h2>
                  <Link to="/missions">All missions</Link>
                </div>
                {data.todaysMissions.length === 0 ? (
                  <p className="muted">Nothing due today. Add a due date to a mission and it will show up here.</p>
                ) : (
                  data.todaysMissions.map((t) => (
                    <div className="list-item" key={t.id}>
                      <div className="grow">
                        <strong>{t.title}</strong>
                        <small>{t.dueDate < today ? 'Overdue · ' : ''}{formatDate(t.dueDate)}</small>
                      </div>
                      <span className={`badge ${t.priority}`}>{t.priority}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="dash-col">
              <div className="card">
                <div className="card-head">
                  <h2>Upcoming study sessions</h2>
                  <Link to="/log">Captain&apos;s Log</Link>
                </div>
                <div className="progress" style={{ marginBottom: 10 }} aria-label="Study progress">
                  <div style={{ width: `${data.studyProgress.percent}%` }} />
                </div>
                {data.upcomingSessions.length === 0 ? (
                  <p className="muted">No upcoming sessions. Plan some in Captain&apos;s Log.</p>
                ) : (
                  data.upcomingSessions.map((s) => (
                    <div className="list-item" key={s.id}>
                      <div className="grow">
                        <strong>{s.subject}</strong>
                        <small>{s.topic ? `${s.topic} · ` : ''}{formatDuration(s.durationMinutes)}</small>
                      </div>
                      <small>{formatDate(s.date)}{s.startTime ? ` ${s.startTime}` : ''}</small>
                    </div>
                  ))
                )}
              </div>
              <div className="card">
                <div className="card-head">
                  <h2>Recent conversations</h2>
                  <Link to="/records"><Archive size={14} /> Records</Link>
                </div>
                {data.recentConversations.length === 0 ? (
                  <p className="muted">No conversations yet. Ask the Navigator something.</p>
                ) : (
                  data.recentConversations.map((c) => (
                    <Link key={c.id} to={`/navigator/${c.id}`} className="list-item" style={{ color: 'inherit' }}>
                      <MessageSquare size={16} className="accent-text" />
                      <div className="grow"><strong>{c.title}</strong></div>
                      <small>{formatRelative(c.updatedAt)}</small>
                    </Link>
                  ))
                )}
              </div>
              <Link to="/cabin" className="quick"><Anchor size={20} /><strong>Captain&apos;s Cabin</strong><span>Profile, theme, notifications</span></Link>
            </div>
          </div>
        </>
      )}
    </>
  );
}
