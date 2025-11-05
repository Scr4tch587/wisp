import { create } from 'zustand';

interface ParsedVersion {
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high';
  deadline?: string;
  category?: string;
  confidence: number;
}

interface Wisp {
  id: string;
  transcript: string;
  parsedVersions: ParsedVersion[];
  status: 'pending_review' | 'reviewed' | 'sent_to_notion' | 'failed';
  timestamp: string;
}

interface WispStore {
  wisps: Wisp[];
  currentWisp: Wisp | null;

  // Actions
  addWisp: (wisp: Wisp) => void;
  updateWisp: (id: string, data: Partial<Wisp>) => void;
  deleteWisp: (id: string) => void;
  setCurrentWisp: (wisp: Wisp | null) => void;
  loadWisps: () => Promise<void>;
}

export const useWispStore = create<WispStore>((set, get) => ({
  wisps: [],
  currentWisp: null,

  addWisp: (wisp) => set((state) => ({
    wisps: [wisp, ...state.wisps],
  })),

  updateWisp: (id, data) => set((state) => ({
    wisps: state.wisps.map((w) =>
      w.id === id ? { ...w, ...data } : w
    ),
  })),

  deleteWisp: (id) => set((state) => ({
    wisps: state.wisps.filter((w) => w.id !== id),
  })),

  setCurrentWisp: (wisp) => set({ currentWisp: wisp }),

  loadWisps: async () => {
    // TODO: Fetch wisps from API
    // const wisps = await api.getWisps();
    // set({ wisps });
  },
}));
