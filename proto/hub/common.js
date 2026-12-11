// Hub prototype: shared helpers. Throwaway code.
// Token and server address live only in this origin's storage
// (localStorage, mirrored to IndexedDB so assumption A can check both).

const KEY_SERVER = 'proto.server';
const KEY_TOKEN = 'proto.token';
const KEY_PENDING = 'proto.pending';

function b64url(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function randomString(n = 32) {
  return b64url(crypto.getRandomValues(new Uint8Array(n)));
}

async function sha256(text) {
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
}

// Short fingerprint so pages can compare tokens without seeing them.
async function fingerprint(text) {
  if (!text) return null;
  return b64url(await sha256(text)).slice(0, 8);
}

function idb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('proto-hub', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('kv');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet(key) {
  const db = await idb();
  return new Promise((resolve, reject) => {
    const req = db.transaction('kv').objectStore('kv').get(key);
    req.onsuccess = () => resolve(req.result ?? null);
    req.onerror = () => reject(req.error);
  });
}

async function idbSet(key, value) {
  const db = await idb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('kv', 'readwrite');
    if (value == null) tx.objectStore('kv').delete(key);
    else tx.objectStore('kv').put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function saveConnection(server, token) {
  if (server == null) localStorage.removeItem(KEY_SERVER); else localStorage.setItem(KEY_SERVER, server);
  if (token == null) localStorage.removeItem(KEY_TOKEN); else localStorage.setItem(KEY_TOKEN, token);
  await idbSet(KEY_TOKEN, token);
}

async function storageStatus() {
  const token = localStorage.getItem(KEY_TOKEN);
  let idbToken = null;
  let idbError = null;
  try { idbToken = await idbGet(KEY_TOKEN); } catch (e) { idbError = String(e); }
  return {
    server: localStorage.getItem(KEY_SERVER),
    localStorage: await fingerprint(token),
    indexedDB: await fingerprint(idbToken),
    idbError,
    topLevel: window.top === window,
  };
}

// Allowed embedding origins: https://*.ghyeok.com, plus *.localhost and tailnet *.ts.net for tests.
function originAllowed(origin) {
  let u;
  try { u = new URL(origin); } catch { return false; }
  if (u.protocol === 'https:' && (u.hostname === 'ghyeok.com' || u.hostname.endsWith('.ghyeok.com'))) return true;
  if (u.protocol === 'http:' && u.hostname.endsWith('.localhost')) return true;
  if (u.protocol === 'https:' && u.hostname.endsWith('.ts.net')) return true;
  return false;
}

function logTo(el, ...parts) {
  const line = `${new Date().toLocaleTimeString()}  ${parts.map(p => typeof p === 'string' ? p : JSON.stringify(p)).join(' ')}`;
  el.textContent = line + '\n' + el.textContent;
}
