'use strict';
const ROOT=new URL(self.registration.scope);
const PREFIX='blackbox-pwa:'+ROOT.href+':';
const CACHE=PREFIX+'c263840fdaf2e2';
const paths=["apple-touch-icon.png", "crypto.html", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "index.html", "manifest.webmanifest"];
const urls=new Set(paths.map(p=>new URL(p,ROOT).href));
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const store=await caches.open(CACHE);
  await store.addAll([...urls].map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name);
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==ROOT.origin)return;
 if(u.href.split('?')[0]===ROOT.href)u.pathname+='index.html';
 u.search='';u.hash='';
 if(!urls.has(u.href))return;
 event.respondWith((async()=>{
  const store=await caches.open(CACHE);
  if(req.mode==='navigate'){
   let response;
   try{response=await fetch(req,{cache:'no-cache'});}
   catch(error){const saved=await store.match(u.href);if(saved)return saved;throw error}
   if(response.ok){try{await store.put(u.href,response.clone())}catch{}}
   else if(response.status>=500){const saved=await store.match(u.href);if(saved)return saved}
   return response;
  }
  return (await store.match(u.href))||fetch(req);
 })());
});
