import { createContext, useContext, useEffect, useState } from 'react';
import { usersApi } from '../api/users';

/**
 * There's no authentication in this app. To satisfy "tasks assigned to the
 * current user" on the dashboard, we let the person pick which team member
 * they're acting as from the sidebar, and persist that choice in
 * localStorage. Swap this out for real auth (JWT/session) in a future app
 * without touching any page — everything reads `currentUserId` from here.
 */
const CurrentUserContext = createContext(null);
const STORAGE_KEY = 'task-manager:currentUserId';

export function CurrentUserProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [currentUserId, setCurrentUserIdState] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? Number(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    usersApi
      .list({ limit: 100 })
      .then((res) => {
        setUsers(res.data);
        setCurrentUserIdState((prev) => {
          if (prev && res.data.some((u) => u.id === prev)) return prev;
          return res.data[0]?.id || null;
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const setCurrentUserId = (id) => {
    setCurrentUserIdState(id);
    localStorage.setItem(STORAGE_KEY, String(id));
  };

  const currentUser = users.find((u) => u.id === currentUserId) || null;

  return (
    <CurrentUserContext.Provider value={{ users, currentUser, currentUserId, setCurrentUserId, loading }}>
      {children}
    </CurrentUserContext.Provider>
  );
}

export function useCurrentUser() {
  const ctx = useContext(CurrentUserContext);
  if (!ctx) throw new Error('useCurrentUser must be used within CurrentUserProvider');
  return ctx;
}
