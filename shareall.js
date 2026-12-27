(function () {
  var pdf = document.getElementById('pdfBtn'), b = document.createElement('button');
  b.className = 'icon-btn';
  b.id = 'shareAllBtn';
  b.innerHTML = '<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="var(--text)" stroke-width="1.8"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/></svg>';
  pdf.parentNode.insertBefore(b, pdf);
  var st = document.createElement('style');
  st.textContent = '.history-header #shareAllBtn{display:none}.history-header.menu #shareAllBtn{display:flex}.simple .history-header #shareAllBtn,.drawing .history-header #shareAllBtn{display:none}';
  document.head.appendChild(st);

  b.addEventListener('click', function () {
    var list = calcHistory.filter(isCard).map(cardCanvas);
    if (!list.length) return;
    var h = list.reduce(function (n, c) { return n + c.height + 16; }, -16);
    var k = Math.min(1, 16000 / h), y = 0;
    var all = document.createElement('canvas');
    all.width = 720 * k;
    all.height = h * k;
    var ctx = all.getContext('2d');
    ctx.scale(k, k);
    ctx.fillStyle = '#d5d5e0';
    ctx.fillRect(0, 0, 720, h);
    list.forEach(function (c) { ctx.drawImage(c, 0, y); y += c.height + 16; });
    var d = atob(all.toDataURL('image/png').split(',')[1]), bytes = new Uint8Array(d.length);
    for (var i = 0; i < d.length; i++) bytes[i] = d.charCodeAt(i);
    var file = new File([bytes], 'sab-hisaab.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file] }).catch(function (e) { if (e.name !== 'AbortError') saveFile(file.name, file); });
    } else saveFile(file.name, file);
  });
})();

(function () {
  var box = document.querySelector('.calc-app'), x = null, y = 0;
  box.addEventListener('touchstart', function (e) {
    x = e.touches.length === 1 ? e.touches[0].clientX : null;
    y = e.touches[0].clientY;
  }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (x === null) return;
    var dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
    x = null;
    if (Math.abs(dx) < 70 || Math.abs(dx) < 2 * Math.abs(dy)) return;
    setMode(!noteMode);
    if (box.animate) box.animate([{ transform: 'translateX(' + (dx > 0 ? -100 : 100) + '%)' }, { transform: 'none' }], 220);
  });
})();

if (window.AndroidApp) (function () {
  var send = function (fn, name, blob) {
    var r = new FileReader();
    r.onload = function () { AndroidApp[fn](name, r.result.split(',')[1]); };
    r.readAsDataURL(blob);
  };
  saveFile = function (name, blob) { send('save', name, blob); };
  Object.defineProperty(navigator, 'canShare', { configurable: true, value: function () { return true; } });
  Object.defineProperty(navigator, 'share', { configurable: true, value: function (d) {
    send('share', d.files[0].name, d.files[0]);
    return Promise.resolve();
  } });
})();
