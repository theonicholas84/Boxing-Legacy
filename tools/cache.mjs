import { writeFileSync, readdirSync } from "node:fs";
const files = [
  "/",
  ...readdirSync("dist", { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile() && f.name !== "sw.js")
    .map((f) => f.parentPath.slice(4).replaceAll("\\", "/") + "/" + f.name),
];
writeFileSync(
  "dist/sw.js",
  `const name='legacy-${Date.now()}'
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(${JSON.stringify(files)})).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('legacy-')&&k!==name).map(k=>caches.delete(k)))).then(()=>clients.claim())))
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===self.location.origin)e.respondWith(caches.open(name).then(c=>c.match(e.request,{ignoreVary:true})).then(r=>r||fetch(e.request)))})`,
);
