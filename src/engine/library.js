// Past videos, kept in this browser only.
const KEEP = 8;

const open = () => new Promise((resolve, reject) => {
  const request = indexedDB.open("dataviz", 1);
  request.onupgradeneeded = () => request.result.createObjectStore("videos", { keyPath: "id" });
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

async function run(mode, work) {
  const db = await open();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction("videos", mode);
      const request = work(tx.objectStore("videos"));
      tx.oncomplete = () => resolve(request?.result);
      tx.onerror = tx.onabort = () => reject(tx.error);
    });
  } finally { db.close(); }
}

export const listVideos = async () => (await run("readonly", (store) => store.getAll())).sort((a, b) => b.id - a.id);
export const removeVideo = (id) => run("readwrite", (store) => store.delete(id));
export async function saveVideo(entry) {
  await run("readwrite", (store) => store.put({ id: Date.now(), ...entry }));
  for (const old of (await listVideos()).slice(KEEP)) await removeVideo(old.id);
}
