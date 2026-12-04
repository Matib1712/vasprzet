/* VA RESPAWN – panel zdalny: praca bez internetu (service worker).
   Powłoka aplikacji z pamięci podręcznej; index.html odświeżany w tle (nowa wersja przy następnym otwarciu).
   fw/latest.json i MQTT (WebSocket) nie przechodzą przez cache. */
var C='va-panel-r4-1';
var SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','mqtt.min.js'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(SHELL)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==C&&k.indexOf('va-panel-')===0}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET')return;var u=new URL(r.url);
 if(u.origin!==location.origin||/\/fw\//.test(u.pathname))return;   /* firmware i obce domeny – zawsze sieć */
 var nav=r.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname);
 if(nav){ /* stale-while-revalidate dla strony (z ignorowaniem #g=… i ?…) */
  e.respondWith(caches.open(C).then(function(c){return c.match('index.html').then(function(hit){var net=fetch(r).then(function(res){if(res&&res.ok)c.put('index.html',res.clone());return res}).catch(function(){return hit});return hit||net})}));return}
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(function(hit){return hit||fetch(r).then(function(res){if(res&&res.ok&&SHELL.some(function(s){return u.pathname.endsWith('/'+s)})){var cp=res.clone();caches.open(C).then(function(c){c.put(r,cp)})}return res})}))});
