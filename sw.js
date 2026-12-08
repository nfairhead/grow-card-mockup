var CACHE = 'grow-card-mockup-v3';
var ASSETS = ['./','index.html','share.html','card.css','card.js','manifest.webmanifest','example.vcf',
  'icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','logo-96.png','qr.png',
  'visa.png','mastercard.png','paypal.png','after_pay.png','apple_pay.png','android_pay.png','eftpos.png'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return Promise.all(ASSETS.map(function(a){ return c.add(a).catch(function(){}); }));
  }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // network first so edits show up, cache as the offline fallback
  e.respondWith(fetch(req).then(function(res){
    var copy = res.clone();
    caches.open(CACHE).then(function(c){ c.put(req, copy); });
    return res;
  }).catch(function(){
    return caches.match(req, {ignoreSearch:true}).then(function(hit){ return hit || caches.match('index.html'); });
  }));
});
