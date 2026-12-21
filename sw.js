/* 筋トレ スタンプ帳：電波がなくても開けるように、ページ本体を端末に控えておく */
const CACHE = 'kintore-v1';
const SHELL = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-180.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== self.location.origin) {
    /* 文字の形（フォント）は一度取れたら控えを使う */
    if (/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
      e.respondWith(caches.open(CACHE).then(c => c.match(r).then(hit => hit || fetch(r).then(res => { c.put(r, res.clone()); return res; }))));
    }
    return;
  }
  /* ページ本体は新しいものを先に取りに行き（ブラウザの古い控えは使わず確かめる）、つながらないときだけ控えを出す */
  e.respondWith(
    fetch(r, {cache: 'no-cache'}).then(res => { if (res && res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; })
      .catch(() => caches.match(r, {ignoreSearch: true}).then(hit => hit || caches.match('./')))
  );
});
