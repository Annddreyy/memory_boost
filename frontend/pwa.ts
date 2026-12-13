import { Resvg } from '@resvg/resvg-js';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const ICON_SIZES = [192, 512];
for (const value of ICON_SIZES) {
  writeFileSync(
    'dist/' + value + '.png',
    new Resvg(readFileSync('public/icon.svg'), {
      fitTo: { mode: 'width', value },
    })
      .render()
      .asPng(),
  );
}
const files = [
  '/',
  '/index.html',
  ...readdirSync('public')
    .filter((x) => x.endsWith('.svg'))
    .map((x) => '/' + x),
  ...ICON_SIZES.map((size) => `/${size}.png`),
  '/manifest.webmanifest',
  ...readdirSync('dist/assets').map((x) => '/assets/' + x),
];
const worker = `
const version='boost-${Date.now()}'
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(${JSON.stringify(files)})).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('boost-')&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(url.origin!==location.origin||url.pathname.startsWith('/api/')||e.request.method!=='GET'){return}
 e.stopImmediatePropagation()
 e.respondWith(caches.open(version).then(async c=>await c.match(e.request.mode==='navigate'?'/index.html':e.request,{ignoreSearch:true,ignoreVary:true})||fetch(e.request)))
})
`;
writeFileSync('dist/sw.js', worker);
writeFileSync(
  'dist/mockServiceWorker.js',
  worker + readFileSync('public/mockServiceWorker.js', 'utf8'),
);
