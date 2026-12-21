// Install the complete version before replacing the previous one.
const version='5.2';
const base=self.registration.scope;
const prefix='leitura-biblica:'+base+':';
const name=prefix+version;
const files=['index.html','style.css?v='+version,'app.js?v='+version,'books.js','reading.js','storage.js','i18n.js','pt-PT.js','offline.js','icon.svg','apple-touch-icon.png'];
const urls=files.map(path=>new URL(path,base).href);

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(name);
    await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})));
  })());
});

// Wait for tabs using the previous version to close.
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const previous=(await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==name);
    await Promise.all(previous.map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET') return;
  const url=new URL(req.url);
  url.hash='';
  if(req.mode==='navigate') url.search='';
  const target=url.href===base ? urls[0] : url.href;
  if(!urls.includes(target)) return;
  event.respondWith((async()=>{
    const cache=await caches.open(name);
    const saved=await cache.match(target);
    if(saved) return saved;
    const response=await fetch(req);
    if(response.ok) await cache.put(target,response.clone()).catch(()=>{});
    return response;
  })());
});

self.addEventListener('message',event=>{
  if(event.data!=='verify' || !event.ports[0]) return;
  event.waitUntil((async()=>{
    const cache=await caches.open(name);
    const items=await Promise.all(urls.map(url=>cache.match(url)));
    event.ports[0].postMessage(items.every(Boolean)?version:null);
  })());
});
