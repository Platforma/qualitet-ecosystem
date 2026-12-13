const CACHE='qm-mobile-v1';
const ASSETS=['./AURA-WORLD.html','./SHOP-AURA.html','./TV-MEDIA.html','./PARTNER-AURA.html','./REKLAMA-PREMIUM.html','./LEGAL-AURA.html','./index.html','./manifest.webmanifest','./QM-PIECZEC.svg','./QM-MARKET.svg','./QM-SHOP.svg','./QM-TV.svg','./QM-HENRYK-AI.svg','./QM-OWNER.svg','./QM-ID.svg','./QM-CRM.svg','./QM-PARTNER.svg','./QM-OS.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS))));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===self.location.origin)e.respondWith(fetch(e.request).catch(()=>caches.match(e.request).then(r=>r||Response.error())))});
