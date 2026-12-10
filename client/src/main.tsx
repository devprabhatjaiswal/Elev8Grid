import BoardView from './boards/Board';

import React, {
  useEffect,
  useState,
} from 'react';

import { createRoot } from 'react-dom/client';

import { columns, type Task } from './data';
import { TaskCard } from './components/TaskCard';
import { TaskDetails } from './components/TaskDetails';

import { useHealth } from './useHealth';

import {
  AuthProvider,
  useAuth,
} from './auth/AuthContext';

import { AuthPage } from './auth/AuthPage';

import {
  WorkspaceProvider,
  useWorkspace,
} from './workspaces/WorkspaceContext';

import WorkspaceSwitcher
  from './workspaces/WorkspaceSwitcher';

import CreateWorkspace
  from './workspaces/CreateWorkspace';

import WorkspaceMembers
  from './workspaces/WorkspaceMembers';

import WorkspaceSettings
  from './workspaces/WorkspaceSettings';

import AcceptInvitation
  from './workspaces/AcceptInvitation';

import './style.css';
import './auth/auth.css';
import './workspaces/workspace.css';

type Page = 'overview' | 'members' | 'settings';

function BoardPreview() {
  const [query, setQuery] = useState('');
  const [priority, setPriority] = useState('All');
  const [assignee, setAssignee] = useState('All');

  const [selected, setSelected] =
    useState<Task | null>(null);

  const filteredColumns = columns.map(column => ({
    ...column,

    tasks: column.tasks.filter(task => {
      const searchable =
        `${task.id} ${task.title} ${task.description}`
          .toLowerCase();

      return (
        searchable.includes(
          query.trim().toLowerCase()
        ) &&
        (priority === 'All' ||
          task.priority === priority) &&
        (assignee === 'All' ||
          task.assignee === assignee)
      );
    }),
  }));

  const count = filteredColumns.reduce(
    (total, column) => total + column.tasks.length,
    0
  );

  return (
    <section className="ws-page">
      <div className="ws-page-heading">
        <div>
          <h1>Project planning</h1>

          <p className="ws-muted">
            Track development tasks and project milestones.
          </p>
        </div>

        <span className="ws-status">
          Read-only preview
        </span>
      </div>

      <div className="ws-preview-notice">
        This board contains local sample tasks.
        Database-connected boards will be added in Step 05.
      </div>

      <div className="ws-preview-toolbar">
        <input
          aria-label="Search tasks"
          placeholder="Search tasks..."
          value={query}
          onChange={event =>
            setQuery(event.target.value)
          }
        />

        <select
          aria-label="Filter by priority"
          value={priority}
          onChange={event =>
            setPriority(event.target.value)
          }
        >
          <option value="All">All priorities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select
          aria-label="Filter by assignee"
          value={assignee}
          onChange={event =>
            setAssignee(event.target.value)
          }
        >
          <option value="All">All assignees</option>
          <option value="Alex">Alex</option>
          <option value="Sam">Sam</option>
        </select>

        <button
          className="ws-secondary"
          onClick={() => {
            setQuery('');
            setPriority('All');
            setAssignee('All');
          }}
        >
          Clear filters
        </button>
      </div>

      <p className="ws-muted" aria-live="polite">
        {count} tasks
      </p>

      <div className="board">
        {filteredColumns.map(column => (
          <section
            className="column"
            key={column.name}
          >
            <div className="column-header">
              <h2>{column.name}</h2>

              <span>{column.tasks.length}</span>
            </div>

            {column.tasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onOpen={() => setSelected(task)}
              />
            ))}

            {column.tasks.length === 0 && (
              <p className="ws-muted">
                No matching tasks
              </p>
            )}
          </section>
        ))}
      </div>

      {selected && (
        <TaskDetails
          task={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </section>
  );
}

function Dashboard() {
  const { user, logout } = useAuth();

  const {
    activeWorkspace,
    loading,
    error,
    refresh,
  } = useWorkspace();

  const [page, setPage] =
    useState<Page>('overview');

  const [showCreate, setShowCreate] =
    useState(false);

  const [loggingOut, setLoggingOut] =
    useState(false);

  const [logoutError, setLogoutError] =
    useState('');

  const [apiOnline, setApiOnline] =
    useState<boolean | null>(null);

  // Preserve the existing health hook.
  useHealth();

  useEffect(() => {
    let active = true;

    async function checkHealth() {
      try {
        const response = await fetch('/api/health');

        if (active) {
          setApiOnline(response.ok);
        }

      } catch {
        if (active) {
          setApiOnline(false);
        }
      }
    }

    void checkHealth();

    const timer = window.setInterval(
      checkHealth,
      10000
    );

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  async function handleLogout() {
    setLoggingOut(true);
    setLogoutError('');

    try {
      await logout();

    } catch {
      setLogoutError(
        'Unable to sign out. Please try again.'
      );

    } finally {
      setLoggingOut(false);
    }
  }

  const navigation: {
    id: Page;
    label: string;
  }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'members', label: 'Team members' },
    { id: 'settings', label: 'Settings' },
  ];

  return (
    <div className="ws-layout">
      <aside className="ws-sidebar">
        <div className="ws-brand">
          <span className="ws-brand-icon">E</span>
          <strong>Elev8Grid</strong>
        </div>

        <WorkspaceSwitcher
          onCreate={() => setShowCreate(true)}
        />

        <div className="ws-navigation">
          <span className="ws-sidebar-label">
            MANAGEMENT
          </span>

          {navigation.map(item => (
            <button
              key={item.id}
              type="button"
              disabled={!activeWorkspace}
              className={
                page === item.id
                  ? 'ws-nav-active'
                  : ''
              }
              aria-current={
                page === item.id ? 'page' : undefined
              }
              onClick={() => setPage(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="ws-sidebar-account">
          <div className="ws-account-name">
            {user?.name}
          </div>

          <small>{user?.email}</small>

          <button
            className="ws-sidebar-button"
            disabled={loggingOut}
            onClick={() => void handleLogout()}
          >
            {loggingOut
              ? 'Signing out...'
              : 'Sign out'}
          </button>

          {logoutError && (
            <small role="alert">
              {logoutError}
            </small>
          )}

          <div className="ws-sidebar-footer">
            Plan. Collaborate. Elevate.
          </div>
        </div>
      </aside>

      <main className="ws-main">
        <header className="ws-topbar">
          <span>
            {activeWorkspace?.name || 'Workspace'}
            {' / '}
            {navigation.find(item =>
              item.id === page
            )?.label}
          </span>

          <span className="ws-health">
            <span
              className={
                `ws-health-dot ${
                  apiOnline === true
                    ? 'online'
                    : apiOnline === false
                      ? 'offline'
                      : ''
                }`
              }
            />

            {apiOnline === true
              ? 'API reachable'
              : apiOnline === false
                ? 'API unavailable'
                : 'Connecting...'}
          </span>
        </header>

        {error && (
          <div className="ws-page">
            <div className="ws-error" role="alert">
              {error}

              <button
                className="ws-secondary"
                onClick={() => void refresh()}
              >
                Retry
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="ws-empty">
            Loading your workspaces...
          </div>
        ) : !activeWorkspace ? (
          <div className="ws-empty">
            <div className="ws-empty-icon">E</div>

            <h1>Create your first workspace</h1>

            <p className="ws-muted">
              Bring your team, projects and tasks
              together in one shared space.
            </p>

            <button
              className="ws-primary"
              onClick={() => setShowCreate(true)}
            >
              + Create workspace
            </button>
          </div>
        ) : (
          <React.Fragment key={activeWorkspace.id}>
            {page === 'overview' && <BoardView workspace={activeWorkspace} />}

            {page === 'members' && (
              <WorkspaceMembers
                workspace={activeWorkspace}
              />
            )}

            {page === 'settings' && (
              <WorkspaceSettings
                key={
                  `${activeWorkspace.id}:${activeWorkspace.name}`
                }
                workspace={activeWorkspace}
              />
            )}
          </React.Fragment>
        )}
      </main>

      {showCreate && (
        <CreateWorkspace
          onClose={() => {
            setShowCreate(false);
            setPage('overview');
          }}
        />
      )}
    </div>
  );
}

function readInvitationToken() {
  const params = new URLSearchParams(
    window.location.hash.slice(1)
  );

  return params.get('invite') || '';
}

function AuthenticatedApp() {
  const [token, setToken] =
    useState(readInvitationToken);

  useEffect(() => {
    function handleHashChange() {
      setToken(readInvitationToken());
    }

    window.addEventListener(
      'hashchange',
      handleHashChange
    );

    return () => {
      window.removeEventListener(
        'hashchange',
        handleHashChange
      );
    };
  }, []);

  function finishInvitation() {
    window.history.replaceState(
      null,
      '',
      window.location.pathname +
        window.location.search
    );

    setToken('');
  }

  return (
    <WorkspaceProvider>
      {token ? (
        <AcceptInvitation
          key={token}
          token={token}
          onFinish={finishInvitation}
        />
      ) : (
        <Dashboard />
      )}
    </WorkspaceProvider>
  );
}

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-loading">
        Loading Elev8Grid...
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return <AuthenticatedApp key={user.id} />;
}

createRoot(
  document.getElementById('root')!
).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
);
