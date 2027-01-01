/* Service worker: ให้ติดตั้งเป็นแอปและเปิดได้แม้ออฟไลน์ (ข้อมูลที่ดึงไว้อยู่ในเบราว์เซอร์อยู่แล้ว) */
var VER='stock-v2.6',SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(VER).then(function(c){return Promise.all(SHELL.map(function(u){return c.add(u).catch(function(){})}))}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==VER}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  var r=e.request;if(r.method!=='GET')return;
  var u=new URL(r.url);
  // ดึงข้อมูลจาก Google Drive (Apps Script) ต้องไปที่เครือข่ายเสมอ ห้ามแคช
  if(/(^|\.)script\.google(usercontent)?\.com$/.test(u.hostname))return;
  if(u.origin===location.origin){
    // หน้าแอปและไฟล์ของเรา: เอาจากเน็ตก่อน เพื่อให้ได้เวอร์ชันใหม่เสมอ ถ้าออฟไลน์ใช้ที่แคชไว้
    e.respondWith(fetch(r).then(function(res){
      if(res&&res.ok){var cp=res.clone();caches.open(VER).then(function(c){c.put(r,cp)})}return res;
    }).catch(function(){return caches.match(r).then(function(m){return m||caches.match('index.html')||caches.match('./')})}));
    return;
  }
  // ไลบรารี/ฟอนต์จาก CDN: ใช้ที่แคชก่อน แล้วอัปเดตเบื้องหลัง
  e.respondWith(caches.match(r).then(function(m){
    var net=fetch(r).then(function(res){if(res&&(res.ok||res.type==='opaque')){var cp=res.clone();caches.open(VER).then(function(c){c.put(r,cp)})}return res}).catch(function(){return m});
    return m||net;
  }));
});
