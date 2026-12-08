(function(){
  var q = new URLSearchParams(location.search);
  var ua = navigator.userAgent || '';
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  function standalone(){
    return q.get('standalone') === '1' || window.navigator.standalone === true ||
      (window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches));
  }
  var android = document.getElementById('androidInstall');
  var ios = document.getElementById('iosHint');
  var btn = document.getElementById('installBtn');
  var deferred = null;

  function refresh(){
    if (standalone()) { android.classList.remove('show'); ios.classList.remove('show'); document.documentElement.classList.add('is-standalone'); return; }
    if (deferred) android.classList.add('show'); else android.classList.remove('show');
    if ((isIOS && isSafari) || q.get('ios') === '1') ios.classList.add('show'); else ios.classList.remove('show');
    if (q.get('android') === '1') android.classList.add('show');
  }
  window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); deferred = e; refresh(); });
  window.addEventListener('appinstalled', function(){ deferred = null; refresh(); });
  btn.addEventListener('click', function(){
    if (!deferred) return;
    deferred.prompt();
    deferred.userChoice.then(function(){ deferred = null; refresh(); });
  });
  if (window.matchMedia) {
    var mm = matchMedia('(display-mode: standalone)');
    if (mm.addEventListener) mm.addEventListener('change', refresh);
  }
  refresh();

  // placeholder links in the mockup do nothing
  document.querySelectorAll('a[href^="#"]').forEach(function(a){ a.addEventListener('click', function(e){ e.preventDefault(); }); });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function(){ navigator.serviceWorker.register('sw.js').catch(function(){}); });
  }
})();
