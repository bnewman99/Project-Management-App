// IndexedDB-backed file storage
// Two object stores: metadata (light, indexed by projectId) and blobs (the actual file bytes).
// Storing them separately keeps the project file-list fast even when files are large.

const DB_NAME = 'm2x_files';
const META = 'meta';
const BLOBS = 'blobs';
const VERSION = 1;

let dbPromise = null;

function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(META)) {
        const os = db.createObjectStore(META, { keyPath: 'id' });
        os.createIndex('projectId', 'projectId', { unique: false });
      }
      if (!db.objectStoreNames.contains(BLOBS)) {
        db.createObjectStore(BLOBS, { keyPath: 'id' });
      }
    };
    req.onsuccess = (e) => resolve(e.target.result);
    req.onerror = (e) => {
      console.error('IndexedDB open failed', e.target.error);
      reject(e.target.error);
    };
  });
  return dbPromise;
}

const uuid = () =>
  (crypto.randomUUID && crypto.randomUUID()) ||
  (Math.random().toString(36).slice(2) + Date.now().toString(36));

export const FileStore = {
  /** Add a File/Blob for a project. Returns the metadata record. */
  async add({ projectId, file }) {
    const meta = {
      id: uuid(),
      projectId,
      name: file.name,
      type: file.type || 'application/octet-stream',
      size: file.size,
      uploadedAt: new Date().toISOString(),
    };
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction([META, BLOBS], 'readwrite');
      tx.objectStore(META).add(meta);
      tx.objectStore(BLOBS).add({ id: meta.id, blob: file });
      tx.oncomplete = () => resolve(meta);
      tx.onerror = (e) => reject(e.target.error);
    });
  },

  /** List all metadata records for a project, newest first. */
  async list(projectId) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(META, 'readonly');
      const idx = tx.objectStore(META).index('projectId');
      const req = idx.getAll(projectId);
      req.onsuccess = () => {
        const arr = req.result || [];
        arr.sort((a, b) => (b.uploadedAt || '').localeCompare(a.uploadedAt || ''));
        resolve(arr);
      };
      req.onerror = (e) => reject(e.target.error);
    });
  },

  /** Fetch the underlying Blob for a given file id. */
  async getBlob(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(BLOBS, 'readonly');
      const req = tx.objectStore(BLOBS).get(id);
      req.onsuccess = () => resolve(req.result?.blob || null);
      req.onerror = (e) => reject(e.target.error);
    });
  },

  /** Delete a single file (metadata + blob). */
  async remove(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction([META, BLOBS], 'readwrite');
      tx.objectStore(META).delete(id);
      tx.objectStore(BLOBS).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = (e) => reject(e.target.error);
    });
  },

  /** Wipe every file associated with a project (used when a project is deleted). */
  async removeProject(projectId) {
    const items = await this.list(projectId);
    await Promise.all(items.map((m) => this.remove(m.id)));
  },

  /** Clear all stored files (metadata + blobs) across every project. */
  async clearAll() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction([META, BLOBS], 'readwrite');
      tx.objectStore(META).clear();
      tx.objectStore(BLOBS).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = (e) => reject(e.target.error);
    });
  },

  /** Trigger a browser download for a file. */
  async download(meta) {
    const blob = await this.getBlob(meta.id);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = meta.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },

  /** Open a file in a new browser tab (works well for PDFs, images, text). */
  async openInTab(meta) {
    const blob = await this.getBlob(meta.id);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener');
    // Revoke after a delay so the new tab has time to load
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  },
};
