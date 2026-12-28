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

(function () {
  var old = document.getElementById('menuPrivacy');
  if (!old) return;
  var link = old.cloneNode(true);
  old.replaceWith(link);
  var box = null;
  var btn = 'width:44px;height:44px;border:0;background:none;color:inherit;flex:none;cursor:pointer';
  var svg = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">';
  function close() { if (box) { box.remove(); box = null; } }
  window.addEventListener('popstate', close);

  link.addEventListener('click', function (e) {
    e.preventDefault();
    if (box) return;
    fetch('privacy.html').then(function (r) { return r.text(); }).then(function (html) {
      if (box) return;
      box = document.createElement('div');
      box.id = 'policyBox';
      box.style.cssText = 'position:fixed;inset:0;z-index:300;display:flex;flex-direction:column;background:#fff;color:#1f1e1d';
      box.innerHTML = '<div style="display:flex;align-items:center;gap:8px;padding:8px;border-bottom:1px solid #e5e5e5">'
        + '<button aria-label="Close" style="' + btn + '">' + svg + '<path d="M6 6l12 12M18 6L6 18"/></svg></button>'
        + '<div style="flex:1;min-width:0;line-height:1.35"><div style="font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Calculator: Guide and Privacy</div>'
        + '<div style="font-size:13px;color:#666">' + location.hostname + '</div></div>'
        + '<button aria-label="Share" style="' + btn + '">' + svg + '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/></svg></button></div>'
        + '<iframe style="flex:1;width:100%;border:0"></iframe>';
      var b = box.querySelectorAll('button'), f = box.querySelector('iframe');
      b[0].onclick = close;
      b[1].onclick = function () {
        var url = new URL('privacy.html', location.href).href;
        if (window.AndroidApp) { var c = document.createElement('canvas'); c.width = 900; c.height = 190; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 900, 190); x.fillStyle = '#111'; x.font = '36px sans-serif'; x.fillText('Calculator: Guide and Privacy', 30, 70); x.font = '28px sans-serif'; x.fillText(url, 30, 130); AndroidApp.share('calculator-policy.png', c.toDataURL().split(',')[1]); }
        else if (navigator.share) navigator.share({ url: url }).catch(function () {});
      };
      f.onload = function () {
        var back = f.contentDocument.querySelector('.back');
        if (back) back.style.display = 'none';
      };
      f.srcdoc = html;
      document.body.appendChild(box);
    });
  });
})();

document.addEventListener('click', function (e) {
  if (e.target.id === 'noteBox') e.stopPropagation();
}, true);

(function () {
  var card = document.getElementById('noteCard');
  if (!card || document.getElementById('noteClose')) return;
  var x = document.createElement('button');
  x.id = 'noteClose';
  x.setAttribute('aria-label', 'Close');
  x.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  card.insertBefore(x, card.firstChild);
  var st = document.createElement('style');
  st.textContent = '#noteBox{padding:14vh 12px 0}#noteCard{max-width:420px;padding:14px 20px 24px;gap:16px}'
    + '#noteClose{align-self:flex-start;display:flex;align-items:center;justify-content:center;width:40px;height:40px;margin-left:-8px;border:0;border-radius:50%;background:var(--surf);color:var(--text);cursor:pointer}'
    + '#noteInput{font-size:18px;padding:18px}#noteSave{font-size:18px;padding:17px}';
  document.head.appendChild(st);
  x.addEventListener('click', function () {
    storeSaved();
    renderHistory();
    noteInput.blur();
    noteBox.classList.remove('show');
  });
  // box ke bahar tap karne se band na ho
  document.addEventListener('click', function (e) {
    if (e.target.id === 'noteBox') e.stopPropagation();
  }, true);
})();

(function () {
  var st = document.createElement('style');
  st.textContent = '#noteBox #noteCard{padding:10px 16px 16px;gap:10px}'
    + '#noteBox #noteClose{width:34px;height:34px}'
    + '#noteBox #noteInput{font-size:15px;padding:9px 12px;border-radius:10px}'
    + '#noteBox #noteSave{font-size:15px;padding:9px;border-radius:10px}';
  document.head.appendChild(st);
})();

(function () {
  var card = document.getElementById('noteCard');
  if (!card || document.getElementById('noteTitle')) return;
  function make(tag, id, text) {
    var e = document.createElement(tag);
    e.id = id;
    e.textContent = text;
    return e;
  }
  var total = make('div', 'noteTotal', '');
  [make('div', 'noteTitle', 'Hisaab save karein?'), make('div', 'noteHint', 'Is hisaab ka jawab:'), total, make('div', 'noteLabel', 'Naam')]
    .forEach(function (e) { card.insertBefore(e, noteInput); });
  var row = make('div', 'noteRow', '');
  var skip = make('button', 'noteSkip', 'Bina naam');
  skip.onclick = function () { document.getElementById('noteClose').click(); };
  row.appendChild(skip);
  row.appendChild(document.getElementById('noteSave'));
  card.appendChild(row);
  new MutationObserver(function () { total.textContent = '= ' + resultDiv.innerText; })
    .observe(noteBox, { attributes: true, attributeFilter: ['class'] });
  var st = document.createElement('style');
  var c = '#noteBox #noteCard ';
  st.textContent = '#noteBox{padding:6vh 20px 0;align-items:flex-start}'
    + '#noteBox #noteCard{max-width:400px;padding:22px 24px 20px;gap:0;border-radius:26px}'
    + c + '#noteClose{display:none}'
    + c + '#noteTitle{font:700 22px var(--fb);color:var(--text);margin-bottom:14px}'
    + c + '#noteHint,' + c + '#noteLabel{font-size:15px;color:var(--sub)}'
    + c + '#noteTotal{font:700 28px var(--fb);color:var(--text);margin:2px 0 14px;word-break:break-all}'
    + c + '#noteInput{margin-top:6px;border:0;border-radius:14px;background:var(--surf);padding:16px;font-size:16px}'
    + c + '#noteRow{display:flex;gap:12px;margin-top:20px}'
    + c + '#noteRow button{flex:1;padding:12px;border-radius:40px;font:600 15px var(--fb);cursor:pointer}'
    + c + '#noteSkip{background:var(--card);color:var(--text);border:1.5px solid var(--dim2)}'
    + c + '#noteSave{background:var(--text);color:var(--card);border:0}';
  document.head.appendChild(st);
})();

(function () {
  var st = document.createElement('style');
  st.textContent = '#noteBox #noteCard #noteRow{justify-content:flex-end;gap:10px;margin-top:14px}'
    + '#noteBox #noteCard #noteRow button{flex:none;min-width:96px;padding:7px 18px;font-size:14px}';
  document.head.appendChild(st);
})();

(function () {
  var st = document.createElement('style');
  st.textContent = '#noteBox #noteCard #noteRow{justify-content:space-between}'
    + '#noteBox #noteCard #noteRow button{flex:none;min-width:100px;padding:6px 16px;font-size:14px}';
  document.head.appendChild(st);
})();
