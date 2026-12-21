// Cada versão instala o conjunto completo antes de substituir a anterior.
const versao='5.0';
const base=self.registration.scope;
const prefixo='leitura-biblica:'+base+':';
const nome=prefixo+versao;
const arquivos=['index.html','style.css?v='+versao,'app.js?v='+versao,'livros.js','leitura.js','storage.js'];
const urls=arquivos.map(path=>new URL(path,base).href);

self.addEventListener('install',evento=>{
  evento.waitUntil((async()=>{
    const cache=await caches.open(nome);
    await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})));
  })());
});

// A atualização aguarda o fechamento das abas que usam a versão anterior.
self.addEventListener('activate',evento=>{
  evento.waitUntil((async()=>{
    const anteriores=(await caches.keys()).filter(k=>k.startsWith(prefixo)&&k!==nome);
    await Promise.all(anteriores.map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch',evento=>{
  const req=evento.request;
  if(req.method!=='GET') return;
  const url=new URL(req.url);
  url.hash='';
  if(req.mode==='navigate') url.search='';
  const alvo=url.href===base ? urls[0] : url.href;
  if(!urls.includes(alvo)) return;
  evento.respondWith((async()=>{
    const cache=await caches.open(nome);
    const salvo=await cache.match(alvo);
    if(salvo) return salvo;
    const resposta=await fetch(req);
    if(resposta.ok) await cache.put(alvo,resposta.clone()).catch(()=>{});
    return resposta;
  })());
});

self.addEventListener('message',evento=>{
  if(evento.data!=='verificar' || !evento.ports[0]) return;
  evento.waitUntil((async()=>{
    const cache=await caches.open(nome);
    const itens=await Promise.all(urls.map(url=>cache.match(url)));
    evento.ports[0].postMessage(itens.every(Boolean)?versao:null);
  })());
});
