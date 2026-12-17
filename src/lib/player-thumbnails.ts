type Thumbnail = { source: string; blob: Blob };

let opened: Promise<IDBDatabase> | undefined;

function database() {
  return opened ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("usefulkit-player-avatars", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("avatars");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function pruneThumbnails(ids: number[]) {
  try {
    const store = (await database()).transaction("avatars", "readwrite").objectStore("avatars");
    const keys = store.getAllKeys();
    keys.onsuccess = () => {
      for (const id of keys.result) {
        if (!ids.includes(Number(id))) store.delete(id);
      }
    };
  } catch { /* Private browsing may disable IndexedDB. */ }
}

async function load(id: number): Promise<Thumbnail | undefined> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const request = db.transaction("avatars").objectStore("avatars").get(id);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function thumbnail(id: number, source: string, signal: AbortSignal, current: () => boolean) {
  const cached = await load(id).catch(() => undefined);
  if (cached?.source === source) return cached.blob;
  signal.throwIfAborted();
  const response = await fetch("/api/roblox-avatar?id=" + id + "&view=thumb", { signal });
  if (!response.ok) throw new Error("Thumbnail unavailable");
  const bitmap = await createImageBitmap(await response.blob());
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  try {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, 80, 80);
  } finally {
    bitmap.close();
  }
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(b => b ? resolve(b) : reject(new Error("Encoding failed")), "image/webp", 0.68));
  signal.throwIfAborted();
  await cacheThumbnail(id, source, blob, current);
  return blob;
}

async function cacheThumbnail(id: number, source: string, blob: Blob, current: () => boolean) {
  try {
    const db = await database();
    if (current()) db.transaction("avatars", "readwrite").objectStore("avatars").put({ source, blob }, id);
  } catch { /* Keep displaying the thumbnail without persistent storage. */ }
}
