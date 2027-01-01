import type { LetterState, MoodId, PaperStyle, RecipientId } from '../../core/letter';
import { clampLetterState } from '../../core/letterGuards';

const DB_NAME = 'kokoro-letter-db';
const STORE_NAME = 'kv';
const VAULT_KEY = 'draft-vault-v1';
const PINNED_KEY = 'pinned-favorites-v1';
const MAX_DRAFTS = 10;
const MAX_PINS = 8;

export interface SavedDraftEntry {
  id: string;
  savedAt: number;
  label: string;
  state: LetterState;
}

export interface PinnedFavoriteEntry {
  id: string;
  pinnedAt: number;
  label: string;
  templateId: string;
  recipient: RecipientId;
  mood: MoodId;
  style: PaperStyle;
  title: string;
  psText: string;
  stamp: string;
}

function openVaultDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE_NAME)) {
          req.result.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function kvGet<T>(key: string): Promise<T | null> {
  const db = await openVaultDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function kvSet(key: string, value: unknown): Promise<void> {
  const db = await openVaultDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function listSavedDrafts(): Promise<SavedDraftEntry[]> {
  const raw = await kvGet<SavedDraftEntry[]>(VAULT_KEY);
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, MAX_DRAFTS).map((entry) => ({
    ...entry,
    state: clampLetterState(entry.state),
  }));
}

export async function saveDraftToVault(
  state: LetterState,
  label?: string
): Promise<SavedDraftEntry[]> {
  const current = await listSavedDrafts();
  const nextEntry: SavedDraftEntry = {
    id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    savedAt: Date.now(),
    label: (label?.trim() || state.title.trim() || '無題の下書き').slice(0, 36),
    state: clampLetterState(state),
  };
  const updated = [nextEntry, ...current].slice(0, MAX_DRAFTS);
  await kvSet(VAULT_KEY, updated);
  return updated;
}

export async function deleteDraftFromVault(id: string): Promise<SavedDraftEntry[]> {
  const current = await listSavedDrafts();
  const updated = current.filter((item) => item.id !== id);
  await kvSet(VAULT_KEY, updated);
  return updated;
}

export async function listPinnedFavorites(): Promise<PinnedFavoriteEntry[]> {
  const raw = await kvGet<PinnedFavoriteEntry[]>(PINNED_KEY);
  return Array.isArray(raw) ? raw.slice(0, MAX_PINS) : [];
}

export async function pinFavorite(
  state: LetterState,
  label?: string
): Promise<PinnedFavoriteEntry[]> {
  const current = await listPinnedFavorites();
  const entry: PinnedFavoriteEntry = {
    id: `pin-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    pinnedAt: Date.now(),
    label: (label?.trim() || `${state.title || 'マイ定番'}`).slice(0, 32),
    templateId: state.templateId,
    recipient: state.recipient,
    mood: state.mood,
    style: { ...state.style },
    title: state.title,
    psText: state.psText,
    stamp: state.stamp,
  };
  const deduped = current.filter(
    (item) => !(item.templateId === entry.templateId && item.style.shape === entry.style.shape)
  );
  const updated = [entry, ...deduped].slice(0, MAX_PINS);
  await kvSet(PINNED_KEY, updated);
  return updated;
}

export async function unpinFavorite(id: string): Promise<PinnedFavoriteEntry[]> {
  const current = await listPinnedFavorites();
  const updated = current.filter((item) => item.id !== id);
  await kvSet(PINNED_KEY, updated);
  return updated;
}
