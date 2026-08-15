import { NavLink } from 'react-router-dom';
import { useCurrentUser } from '../context/CurrentUserContext';
import { useTheme } from '../context/ThemeContext';

const LINKS = [
  { to: '/', label: 'Dashboard', icon: '#', end: true },
  { to: '/tasks', label: 'Tasks', icon: '$' },
  { to: '/kanban', label: 'Kanban', icon: '~' },
  { to: '/users', label: 'Users', icon: '@' },
];

/**
 * `open` / `onClose` only matter on tablet/mobile, where the sidebar is an
 * off-canvas drawer toggled by the hamburger button in App.jsx. On desktop
 * the sidebar is always visible and these props are simply unused.
 */
export default function Sidebar({ open = false, onClose }) {
  const { users, currentUserId, setCurrentUserId, loading } = useCurrentUser();
  const { theme, toggleTheme } = useTheme();

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          style={{ background: 'var(--backdrop)' }}
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-[min(280px,82vw)] -translate-x-full flex-col gap-7 border-r border-border bg-surface px-4 py-6 shadow-md transition-transform duration-200 ease-in-out lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:w-auto lg:translate-x-0 lg:shadow-none ${
          open ? 'translate-x-0' : ''
        }`}
      >
        <div className="flex items-baseline gap-1.5 px-2">
          <span className="font-display text-[17px] font-bold">Tasks</span>
          <button
            type="button"
            className="ml-auto px-1.5 py-0.5 text-[22px] leading-none text-ink-soft lg:hidden"
            onClick={onClose}
            aria-label="Close menu"
          >
            ×
          </button>
        </div>
        

        <nav className="flex flex-col gap-0.5">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-sm px-2.5 py-[9px] text-[13.5px] font-medium no-underline transition-colors duration-150 ${
                  isActive ? 'bg-accent-soft text-accent' : 'text-ink-soft hover:bg-surface-sunken hover:text-ink'
                }`
              }
              onClick={onClose}
            >
              <span className="w-4 text-center font-mono text-xs">{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </nav>
        
        <button
          type="button"
          className="mx-2 flex items-center gap-2 rounded-sm border border-border-strong bg-surface px-2.5 py-2 text-[12.5px] font-medium text-ink transition-colors duration-150 hover:bg-surface-sunken"
          onClick={toggleTheme}
          aria-label="Toggle dark mode"
        >
          <span>{theme === 'dark' ? '\u2600' : '\u263E'}</span>
          {theme === 'dark' ? 'Light mode' : 'Dark mode'}
        </button>

        <div className="mt-auto px-2 font-mono text-[11px] text-ink-faint">task-manager-api &middot; v1</div>
      </aside>
    </>
  );
}
