const CACHE='buhay-c546b8fda04620';
const FILES=[
 "./index.html",
 "./manifest.json",
 "./assets/art/actors.png",
 "./assets/art/bath.png",
 "./assets/art/clinic.png",
 "./assets/art/court.png",
 "./assets/art/diner.png",
 "./assets/art/faces.png",
 "./assets/art/hall.png",
 "./assets/art/home-night.png",
 "./assets/art/home.png",
 "./assets/art/jeep.png",
 "./assets/art/kitchen-night.png",
 "./assets/art/kitchen.png",
 "./assets/art/logo.png",
 "./assets/art/market.png",
 "./assets/art/mart.png",
 "./assets/art/roof.png",
 "./assets/art/room-night.png",
 "./assets/art/room.png",
 "./assets/art/school.png",
 "./assets/art/store.png",
 "./assets/art/street-night.png",
 "./assets/art/street.png",
 "./assets/art/terminal.png",
 "./assets/art/title.png",
 "./assets/art/work.png",
 "./assets/fonts/pixel.ttf",
 "./assets/fonts/text.ttf",
 "./assets/icons/192.png",
 "./assets/icons/512.png",
 "./css/base.css",
 "./css/game.css",
 "./css/panels.css",
 "./css/responsive.css",
 "./js/data/badges.js",
 "./js/data/economy.js",
 "./js/data/endings.js",
 "./js/data/phone.js",
 "./js/data/scenes.js",
 "./js/data/silong.js",
 "./js/data/studio.js",
 "./js/data/world.js",
 "./js/engine/court.js",
 "./js/engine/simulation.js",
 "./js/engine/stage.js",
 "./js/main.js",
 "./js/systems/activities.js",
 "./js/systems/audio.js",
 "./js/systems/ledger.js",
 "./js/systems/save.js",
 "./js/systems/settings.js",
 "./js/systems/silong.js",
 "./js/systems/studio.js",
 "./js/ui/dom.js",
 "./js/ui/game.js",
 "./js/ui/ledger.js",
 "./js/ui/panels.js",
 "./js/ui/phone.js",
 "./PLAY_BUHAY.html",
 "./README.md",
 "./LICENSE-ASSETS.md"
];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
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
