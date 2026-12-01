import { Outlet } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { CharacterSlot, CompassRose, Logo } from '../components/PirateArt';
import { useTheme } from '../context/ThemeContext';

export default function AuthLayout() {
  const { theme, toggle } = useTheme();
  return (
    <div className="auth-shell">
      <section className="auth-art" aria-hidden="false">
        <div className="auth-art-inner">
          <Logo />
          <div className="auth-character">
            <CharacterSlot name="crew" alt="Crew illustration" fallback="ship" size={300} />
          </div>
          <h2>Chart your course with an AI first mate.</h2>
          <p>Chat, write, study, plan and code, all from one captain's deck.</p>
        </div>
        <CompassRose size={220} className="auth-compass" />
      </section>
      <section className="auth-form-col">
        <button className="icon-btn auth-theme" onClick={toggle} aria-label="Toggle theme">
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <div className="auth-card">
          <div className="only-mobile auth-mobile-logo">
            <Logo />
          </div>
          <Outlet />
        </div>
      </section>
    </div>
  );
}
