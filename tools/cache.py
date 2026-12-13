# Optional release helper. Run in the gameplay root when changing cached files.
from pathlib import Path
import hashlib,json
urls=['index.html','manifest.json']+sorted(str(p) for n in ('js','assets','css') for p in Path(n).rglob('*') if p.is_file() and p.suffix!='.txt')+[p for p in ('PLAY_BUHAY.html','README.md','LICENSE-ASSETS.md') if Path(p).exists()]
hash=hashlib.sha256(b''.join(Path(p).read_bytes() for p in urls)).hexdigest()[:14]
Path('sw.js').write_text(f"const CACHE='buhay-{hash}';\nconst FILES={json.dumps(['./'+p for p in urls],indent=1)};\n"+'''self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('buhay-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  const hit=await c.match(e.request.mode==='navigate'?'./index.html':e.request,{ignoreSearch:true});
  if(hit)return hit;
  try{return await fetch(e.request)}catch{return new Response('BUHAY: The local cache is incomplete. Reopen the extracted game folder.',{status:503});}
 })());
});
''')
