type Listener = () => void;

interface LoaderEntry {
  key: string;
  label?: string;
}

interface LoadingSnapshot {
  isLoading: boolean;
  label?: string;
}

const activeLoaders = new Map<string, string | undefined>();
const listeners = new Set<Listener>();

let cachedSnapshot: LoadingSnapshot = { isLoading: false, label: undefined };
const SERVER_SNAPSHOT: LoadingSnapshot = { isLoading: false, label: undefined };

function updateSnapshot(): void {
  if (activeLoaders.size === 0) {
    cachedSnapshot = { isLoading: false, label: undefined };
    return;
  }

  let latestLabel: string | undefined;
  for (const label of activeLoaders.values()) {
    if (label) {
      latestLabel = label;
    }
  }

  cachedSnapshot = { isLoading: true, label: latestLabel };
}

function emit(): void {
  updateSnapshot();
  for (const listener of listeners) {
    listener();
  }
}

export const loadingStore = {
  set(key: string, active: boolean, label?: string): void {
    const currentlyActive = activeLoaders.has(key);
    const currentLabel = activeLoaders.get(key);

    if (active) {
      if (currentlyActive && currentLabel === label) return;
      activeLoaders.set(key, label);
      emit();
    } else if (currentlyActive) {
      activeLoaders.delete(key);
      emit();
    }
  },

  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  getSnapshot(): LoadingSnapshot {
    return cachedSnapshot;
  },

  getServerSnapshot(): LoadingSnapshot {
    return SERVER_SNAPSHOT;
  },
};

export type { LoaderEntry };

