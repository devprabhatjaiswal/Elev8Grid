
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';

import { columns, type Task } from './data';
import { TaskCard } from './components/TaskCard';
import { TaskDetails } from './components/TaskDetails';
import { useHealth } from './useHealth';

import { AuthProvider, useAuth } from './auth/AuthContext';
import { AuthPage } from './auth/AuthPage';

import './style.css';
import './auth/auth.css';

function Dashboard() {
  const status = useHealth();
  const { user, logout } = useAuth();

  const [query, setQuery] = useState('');
  const [priority, setPriority] = useState('All');
  const [assignee, setAssignee] = useState('All');
  const [selected, setSelected] = useState<Task | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  const filtered = columns.map(column => ({
    ...column,
    tasks: column.tasks.filter(task =>
      `${task.id} ${task.title} ${task.description}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()) &&
      (priority === 'All' || task.priority === priority) &&
      (assignee === 'All' || task.assignee === assignee)
    ),
  }));

  async function handleLogout() {
    setLoggingOut(true);
    setLogoutError('');

    try {
      await logout();
    } catch {
      setLogoutError('Unable to sign out. Please try again.');
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="layout">
      <aside>
        <div className="brand">
          <span className="logo">E</span> Elev8Grid
        </div>

        <div className="workspace">
          <small>WORKSPACE</small>
          <strong>Demo workspace</strong>
        </div>

        <small>BOARDS</small>

        <nav aria-label="Boards">
          <span className="selected" aria-current="page">
            ▪ &nbsp; Project planning
          </span>
        </nav>

        <div className="account-panel">
          <small>YOUR ACCOUNT</small>
          <strong>{user?.name}</strong>
          <small>{user?.email}</small>

          <button
            className="account-logout"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? 'Signing out...' : 'Sign out'}
          </button>

          {logoutError && (
            <p className="account-error" role="alert">
              {logoutError}
            </p>
          )}
        </div>

        <div className="sidebar-note">
          Development preview
          <br />
          Local sample data
        </div>
      </aside>

      <main>
        <header>
          <span>Workspace / Project planning</span>

          <span role="status" className="health">
            <i
              className={
                status === 'API reachable' ? 'online' : ''
              }
            />
            {status}
          </span>
        </header>

        <section className="intro">
          <div>
            <h1>Project planning</h1>
            <p>
              Track development tasks and project milestones.
            </p>
          </div>

          <span className="preview">Read-only preview</span>
        </section>

        <div className="toolbar">
          <label>
            Search
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search tasks..."
            />
          </label>

          <label>
            Priority
            <select
              value={priority}
              onChange={e => setPriority(e.target.value)}
            >
              {['All', 'High', 'Medium', 'Low'].map(value => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>

          <label>
            Assignee
            <select
              value={assignee}
              onChange={e => setAssignee(e.target.value)}
            >
              {['All', 'Alex', 'Sam'].map(value => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>

          <button
            className="reset"
            onClick={() => {
              setQuery('');
              setPriority('All');
              setAssignee('All');
            }}
          >
            Clear filters
          </button>
        </div>

        <p className="count" aria-live="polite">
          {filtered.reduce(
            (total, column) => total + column.tasks.length,
            0
          )} tasks shown
        </p>

        <div className="board">
          {filtered.map(column => (
            <section className="column" key={column.name}>
              <h2>
                {column.name}
                <span>{column.tasks.length}</span>
              </h2>

              {column.tasks.map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onOpen={() => setSelected(task)}
                />
              ))}

              {!column.tasks.length && (
                <p className="empty">No matching tasks</p>
              )}
            </section>
          ))}
        </div>

        <footer>
          Authentication enabled. Board data is currently
          a local preview.
        </footer>
      </main>

      {selected && (
        <TaskDetails
          task={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-loading" role="status">
        Loading Elev8Grid...
      </div>
    );
  }

  return user ? <Dashboard /> : <AuthPage />;
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
);
