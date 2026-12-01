import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Anchor,
  Archive,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Mail,
  Menu,
  Moon,
  ScrollText,
  Sun,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { Logo } from '../components/PirateArt';
import { initials } from '../utils/format';

export const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/navigator', label: 'AI Navigator', icon: Compass },
  { to: '/bottle', label: 'Message in a Bottle', icon: Mail },
  { to: '/scroll', label: 'Knowledge Scroll', icon: ScrollText },
  { to: '/log', label: "Captain's Log", icon: BookOpen },
  { to: '/missions', label: 'Crew Missions', icon: ListChecks },
  { to: '/engineer', label: "Ship's Engineer", icon: Wrench },
  { to: '/records', label: 'Adventure Records', icon: Archive },
  { to: '/cabin', label: "Captain's Cabin", icon: Anchor },
];

function readCollapsed() {
  try {
    return localStorage.getItem('gl-sidebar') === 'collapsed';
  } catch {
    return false;
  }
}

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [drawer, setDrawer] = useState(false);

  useEffect(() => setDrawer(false), [location.pathname]);

  useEffect(() => {
    try {
      localStorage.setItem('gl-sidebar', collapsed ? 'collapsed' : 'expanded');
    } catch {
      /* ignore */
    }
  }, [collapsed]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setDrawer(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const current = NAV.find((n) => location.pathname.startsWith(n.to));

  const signOut = () => {
    logout();
    toast.info('Fair winds, Captain. You are signed out.');
    navigate('/login', { replace: true });
  };

  return (
    <div className={`app ${collapsed ? 'is-collapsed' : ''}`}>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      {drawer && <div className="scrim" onClick={() => setDrawer(false)} aria-hidden="true" />}

      <aside className={`sidebar ${drawer ? 'open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-top">
          <Logo compact={collapsed && !drawer} />
          <button className="icon-btn only-mobile" onClick={() => setDrawer(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>
        <nav>
          <ul>
            {NAV.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink to={to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} title={label}>
                  <Icon size={20} aria-hidden="true" />
                  <span className="nav-label">{label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="sidebar-bottom">
          <button className="nav-link only-desktop" onClick={() => setCollapsed((c) => !c)} aria-pressed={collapsed}>
            {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
            <span className="nav-label">Collapse menu</span>
          </button>
          <button className="nav-link" onClick={signOut}>
            <LogOut size={20} aria-hidden="true" />
            <span className="nav-label">Log out</span>
          </button>
        </div>
      </aside>

      <div className="main-col">
        <header className="topbar">
          <button className="icon-btn only-mobile" onClick={() => setDrawer(true)} aria-label="Open menu">
            <Menu size={22} />
          </button>
          <div className="topbar-title">{current?.label || 'GRAND LINE AI'}</div>
          <div className="topbar-actions">
            <button
              className="icon-btn"
              onClick={toggle}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button className="avatar-btn" onClick={() => navigate('/cabin')} aria-label="Open Captain's Cabin">
              {user?.profileImage ? (
                <img src={user.profileImage} alt="" />
              ) : (
                <span>{initials(user?.fullName)}</span>
              )}
            </button>
          </div>
        </header>
        <main id="main" className="content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
