import { useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import DashboardPage from './pages/DashboardPage';
import TasksPage from './pages/TasksPage';
import TaskDetailPage from './pages/TaskDetailPage';
import UsersPage from './pages/UsersPage';
import KanbanPage from './pages/KanbanPage';

export default function App() {
  // Off-canvas sidebar state for tablet/mobile — toggled by the hamburger
  // button below. Ignored on desktop, where the sidebar is always visible
  // via CSS. Closing on route change means every navigation lands the
  // person back on a full view of the page (dashboard is still the
  // default route, "/").
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[232px_1fr]">
      <div className="flex items-center gap-3 border-b border-border bg-surface px-4 py-3 sticky top-0 z-30 lg:hidden">
        <button
          type="button"
          className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-border-strong bg-transparent"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
        >
          <span className="flex w-4 flex-col gap-1" aria-hidden="true">
            <span className="block h-0.5 rounded-sm bg-ink" />
            <span className="block h-0.5 rounded-sm bg-ink" />
            <span className="block h-0.5 rounded-sm bg-ink" />
          </span>
        </button>
        <span className="font-display text-base font-bold">Tasks</span>
      </div>

      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />

      <main className="max-w-[1160px] p-5 pb-16 lg:px-10 lg:py-8 lg:pb-16">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/tasks/:id" element={<TaskDetailPage />} />
          <Route path="/kanban" element={<KanbanPage />} />
          <Route path="/users" element={<UsersPage />} />
        </Routes>
      </main>
    </div>
  );
}
