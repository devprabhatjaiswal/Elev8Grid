
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  type ReactNode,
} from 'react';

import { useAuth } from '../auth/AuthContext';

import {
  workspaceApi,
  errorMessage,
  type Workspace,
} from './api';

interface WorkspaceContextType {
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  loading: boolean;
  error: string;

  selectWorkspace: (id: string) => void;

  refresh: () => Promise<void>;

  createWorkspace: (
    name: string
  ) => Promise<Workspace>;

  renameWorkspace: (
    id: string,
    name: string
  ) => Promise<void>;

  acceptInvitation: (
    token: string
  ) => Promise<Workspace>;
}

const WorkspaceContext =
  createContext<WorkspaceContextType | null>(null);

export function WorkspaceProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { user } = useAuth();

  const [workspaces, setWorkspaces] =
    useState<Workspace[]>([]);

  const [activeId, setActiveId] =
    useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const requestId = useRef(0);

  const storageKey =
    `elev8grid-workspace-${user?.id || 'guest'}`;

  const refresh = useCallback(async () => {
    const currentRequest = ++requestId.current;

    if (!user) {
      setWorkspaces([]);
      setActiveId(null);
      setLoading(false);
      return;
    }

    try {
      const result = await workspaceApi.list();

      if (currentRequest !== requestId.current) {
        return;
      }

      setWorkspaces(result.workspaces);

      setActiveId(previous => {
        const saved =
          previous || localStorage.getItem(storageKey);

        if (
          saved &&
          result.workspaces.some(w => w.id === saved)
        ) {
          return saved;
        }

        return result.workspaces[0]?.id || null;
      });

      setError('');

    } catch (err) {
      if (currentRequest === requestId.current) {
        setError(errorMessage(err));
      }
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  }, [user?.id, storageKey]);

  useEffect(() => {
    setLoading(true);
    void refresh();

    return () => {
      requestId.current++;
    };
  }, [refresh]);

  useEffect(() => {
    if (activeId) {
      localStorage.setItem(storageKey, activeId);
    }
  }, [activeId, storageKey]);

  useEffect(() => {
    const handleFocus = () => {
      void refresh();
    };

    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, [refresh]);

  const activeWorkspace =
    workspaces.find(w => w.id === activeId) || null;

  function selectWorkspace(id: string) {
    if (workspaces.some(w => w.id === id)) {
      setActiveId(id);
    }
  }

  async function createWorkspace(name: string) {
    const { workspace } =
      await workspaceApi.create(name);

    requestId.current++;

    setWorkspaces(previous => [
      ...previous.filter(w => w.id !== workspace.id),
      workspace,
    ]);

    setActiveId(workspace.id);
    setLoading(false);
    setError('');

    return workspace;
  }

  async function renameWorkspace(
    id: string,
    name: string
  ) {
    const { workspace } =
      await workspaceApi.rename(id, name);

    requestId.current++;

    setWorkspaces(previous =>
      previous.map(item =>
        item.id === id ? workspace : item
      )
    );
  }

  async function acceptInvitation(token: string) {
    const { workspace } =
      await workspaceApi.accept(token);

    requestId.current++;

    setWorkspaces(previous => [
      ...previous.filter(w => w.id !== workspace.id),
      workspace,
    ]);

    setActiveId(workspace.id);
    setLoading(false);
    setError('');

    return workspace;
  }

  return (
    <WorkspaceContext.Provider
      value={{
        workspaces,
        activeWorkspace,
        loading,
        error,
        selectWorkspace,
        refresh,
        createWorkspace,
        renameWorkspace,
        acceptInvitation,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);

  if (!context) {
    throw new Error(
      'useWorkspace must be used inside WorkspaceProvider'
    );
  }

  return context;
}
