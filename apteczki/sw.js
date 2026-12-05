/* VA RESPAWN – panel zdalny: praca bez internetu (service worker).
   Powłoka aplikacji z pamięci podręcznej; index.html odświeżany w tle (nowa wersja przy następnym otwarciu).
   fw/latest.json i MQTT (WebSocket) nie przechodzą przez cache.
   UWAGA: przy zmianie mqtt.min.js (nowa wersja, nowe SRI w index.html) PODNIEŚ wersję C – inaczej offline zostanie stara biblioteka
   i nowa strona jej nie przyjmie (SRI). Nowa wersja index.html: SW wysyła do stron {t:'nowa'} -> baner „Nowa wersja – stuknij, żeby odświeżyć”. */
var C='va-panel-r9c-1';   /* R9c: strona najpierw z sieci (zawsze najnowsza), z pamięci tylko bez internetu */
var SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','mqtt.min.js'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(SHELL)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==C&&k.indexOf('va-panel-')===0}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET')return;var u=new URL(r.url);
 if(u.origin!==location.origin||/\/fw\//.test(u.pathname))return;   /* firmware i obce domeny – zawsze sieć */
 var nav=r.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname);
 if(nav){ /* R9c: network-first – przy sieci zawsze świeża strona, bez internetu ostatnia zapisana */
  e.respondWith(fetch(r,{cache:'no-store'}).then(function(res){if(res&&res.ok){var cp=res.clone();caches.open(C).then(function(c){c.put('index.html',cp)})}return res}).catch(function(){return caches.open(C).then(function(c){return c.match('index.html')})}));return}
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(function(hit){return hit||fetch(r).then(function(res){if(res&&res.ok&&SHELL.some(function(s){return u.pathname.endsWith('/'+s)})){var cp=res.clone();caches.open(C).then(function(c){c.put(r,cp)})}return res})}))});
