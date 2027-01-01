import type { LetterState, MoodId, RecipientId } from '../../core/letter';
import { clampLetterState } from '../../core/letterGuards';

const DB_NAME = 'kokoro-letter-db';
const STORE_NAME = 'kv';
const DRAFT_KEY = 'current-draft';
const SETTINGS_KEY = 'app-settings';

export interface AppSettings {
  soundEnabled: boolean;
  proofreadEnabled: boolean;
  checkToneConsistency: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: true,
  proofreadEnabled: true,
  checkToneConsistency: false,
};

function openDb(): Promise<IDBDatabase | null> {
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

async function idbGet<T>(key: string): Promise<T | null> {
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(key);
    req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
    req.onerror = () => resolve(null);
  });
}

async function idbSet(key: string, value: unknown): Promise<void> {
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export async function saveDraftToIdb(state: LetterState): Promise<void> {
  await idbSet(DRAFT_KEY, state);
}

export async function loadDraftFromIdb(): Promise<LetterState | null> {
  return idbGet<LetterState>(DRAFT_KEY);
}

export async function clearDraftFromIdb(): Promise<void> {
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(DRAFT_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export async function loadSettingsFromIdb(): Promise<AppSettings> {
  const saved = await idbGet<Partial<AppSettings>>(SETTINGS_KEY);
  return { ...DEFAULT_SETTINGS, ...saved };
}

export async function saveSettingsToIdb(settings: AppSettings): Promise<void> {
  await idbSet(SETTINGS_KEY, settings);
}

export async function hydrateStudioFromIdb(
  recipient: RecipientId,
  mood: MoodId,
  hasHash: boolean
): Promise<{ settings: AppSettings; draft: LetterState | null }> {
  const settings = await loadSettingsFromIdb();
  if (hasHash) return { settings, draft: null };
  const saved = await loadDraftFromIdb();
  const draft =
    saved && saved.recipient === recipient && saved.mood === mood
      ? clampLetterState(saved)
      : null;
  return { settings, draft };
}
