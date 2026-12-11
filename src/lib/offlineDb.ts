import {
  Announcement,
  OfflineSyncMeta,
  PastPaperItem,
  QcmQuestion,
  School,
} from '../types/tilmid';
import {
  cacheAnnouncementsOffline,
  cacheSchoolsOffline,
  loadOfflineAnnouncements,
  loadOfflineSchools,
} from './tilmidHelpers';

const DB_NAME = 'tilmid_offline_db';
const DB_VERSION = 1;
const STORE_SCHOOLS = 'schools';
const STORE_ANNOUNCEMENTS = 'announcements';
const STORE_PAST_PAPERS = 'pastPapers';
const STORE_QCM = 'qcmBank';
const STORE_META = 'meta';
const META_KEY = 'snapshot_meta';
const LS_PAPERS_KEY = 'tilmid_offline_past_papers_v1';
const LS_QCM_KEY = 'tilmid_offline_qcm_v1';
const LS_META_KEY = 'tilmid_offline_meta_v1';

export interface OfflineSnapshotInput {
  schools: School[];
  announcements: Announcement[];
  pastPapers: PastPaperItem[];
  qcmBank: QcmQuestion[];
}

export interface OfflineSnapshotResult extends OfflineSnapshotInput {
  meta: OfflineSyncMeta | null;
}

function isIndexedDbSupported(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function openTilmidDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isIndexedDbSupported()) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_SCHOOLS)) {
        db.createObjectStore(STORE_SCHOOLS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_ANNOUNCEMENTS)) {
        db.createObjectStore(STORE_ANNOUNCEMENTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_PAST_PAPERS)) {
        db.createObjectStore(STORE_PAST_PAPERS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_QCM)) {
        db.createObjectStore(STORE_QCM, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open IndexedDB'));
  });
}

function readStoreAll<T>(db: IDBDatabase, storeName: string): Promise<T[]> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as T[]) || []);
    req.onerror = () => reject(req.error || new Error(`Failed reading ${storeName}`));
  });
}

function replaceStoreItems<T>(db: IDBDatabase, storeName: string, items: T[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    store.clear();
    for (const item of items) {
      store.put(item);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error(`Failed writing ${storeName}`));
  });
}

function saveLocalFallback(input: OfflineSnapshotInput, meta: OfflineSyncMeta): void {
  cacheSchoolsOffline(input.schools);
  cacheAnnouncementsOffline(input.announcements);
  try {
    localStorage.setItem(LS_PAPERS_KEY, JSON.stringify(input.pastPapers));
    localStorage.setItem(LS_QCM_KEY, JSON.stringify(input.qcmBank));
    localStorage.setItem(LS_META_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage quota issues
  }
}

function loadLocalFallback(defaults: OfflineSnapshotInput): OfflineSnapshotResult {
  let pastPapers = defaults.pastPapers;
  let qcmBank = defaults.qcmBank;
  let meta: OfflineSyncMeta | null = null;

  try {
    const rawPapers = localStorage.getItem(LS_PAPERS_KEY);
    if (rawPapers) {
      const parsed = JSON.parse(rawPapers);
      if (Array.isArray(parsed) && parsed.length > 0) pastPapers = parsed;
    }
    const rawQcm = localStorage.getItem(LS_QCM_KEY);
    if (rawQcm) {
      const parsed = JSON.parse(rawQcm);
      if (Array.isArray(parsed) && parsed.length > 0) qcmBank = parsed;
    }
    const rawMeta = localStorage.getItem(LS_META_KEY);
    if (rawMeta) {
      meta = JSON.parse(rawMeta) as OfflineSyncMeta;
    }
  } catch {
    // Ignore parse errors
  }

  return {
    schools: loadOfflineSchools(defaults.schools),
    announcements: loadOfflineAnnouncements(defaults.announcements),
    pastPapers,
    qcmBank,
    meta,
  };
}

export async function saveOfflineSnapshot(
  input: OfflineSnapshotInput
): Promise<OfflineSyncMeta> {
  const nowIso = new Date().toISOString();
  const baseMeta: OfflineSyncMeta = {
    id: META_KEY,
    lastSyncedAt: nowIso,
    schoolsCount: input.schools.length,
    announcementsCount: input.announcements.length,
    pastPapersCount: input.pastPapers.length,
    qcmCount: input.qcmBank.length,
    storageEngine: 'indexeddb',
  };

  try {
    const db = await openTilmidDb();
    try {
      await Promise.all([
        replaceStoreItems(db, STORE_SCHOOLS, input.schools),
        replaceStoreItems(db, STORE_ANNOUNCEMENTS, input.announcements),
        replaceStoreItems(db, STORE_PAST_PAPERS, input.pastPapers),
        replaceStoreItems(db, STORE_QCM, input.qcmBank),
        replaceStoreItems(db, STORE_META, [baseMeta]),
      ]);
      saveLocalFallback(input, baseMeta);
      return baseMeta;
    } finally {
      db.close();
    }
  } catch {
    const fallbackMeta: OfflineSyncMeta = {
      ...baseMeta,
      storageEngine: 'localstorage',
    };
    saveLocalFallback(input, fallbackMeta);
    return fallbackMeta;
  }
}

export async function loadOfflineSnapshot(
  defaults: OfflineSnapshotInput
): Promise<OfflineSnapshotResult> {
  try {
    const db = await openTilmidDb();
    try {
      const [schools, announcements, pastPapers, qcmBank, metaList] = await Promise.all([
        readStoreAll<School>(db, STORE_SCHOOLS),
        readStoreAll<Announcement>(db, STORE_ANNOUNCEMENTS),
        readStoreAll<PastPaperItem>(db, STORE_PAST_PAPERS),
        readStoreAll<QcmQuestion>(db, STORE_QCM),
        readStoreAll<OfflineSyncMeta>(db, STORE_META),
      ]);

      const meta = metaList.find((m) => m.id === META_KEY) || null;
      if (schools.length === 0 && pastPapers.length === 0 && !meta) {
        return loadLocalFallback(defaults);
      }

      return {
        schools: schools.length > 0 ? schools : defaults.schools,
        announcements: announcements.length > 0 ? announcements : defaults.announcements,
        pastPapers: pastPapers.length > 0 ? pastPapers : defaults.pastPapers,
        qcmBank: qcmBank.length > 0 ? qcmBank : defaults.qcmBank,
        meta,
      };
    } finally {
      db.close();
    }
  } catch {
    return loadLocalFallback(defaults);
  }
}

export async function clearOfflineCache(): Promise<void> {
  try {
    const db = await openTilmidDb();
    try {
      await Promise.all([
        replaceStoreItems(db, STORE_SCHOOLS, []),
        replaceStoreItems(db, STORE_ANNOUNCEMENTS, []),
        replaceStoreItems(db, STORE_PAST_PAPERS, []),
        replaceStoreItems(db, STORE_QCM, []),
        replaceStoreItems(db, STORE_META, []),
      ]);
    } finally {
      db.close();
    }
  } catch {
    // Ignore IndexedDB error
  }

  try {
    localStorage.removeItem('tilmid_offline_schools_v1');
    localStorage.removeItem('tilmid_offline_announcements_v1');
    localStorage.removeItem(LS_PAPERS_KEY);
    localStorage.removeItem(LS_QCM_KEY);
    localStorage.removeItem(LS_META_KEY);
  } catch {
    // Ignore storage error
  }
}
