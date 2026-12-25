import os, re, shutil, urllib.request

A = 'android/app/src/main/assets'
os.makedirs(A, exist_ok=True)
os.makedirs('android/app/src/main/res/drawable', exist_ok=True)
shutil.copy('icon-512.png', 'android/app/src/main/res/drawable/ic.png')
shutil.copy('shareall.js', A)

def get(u):
    ua = 'Mozilla/5.0 (Linux; Android 10) Chrome/120 Safari/537.36'
    return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': ua})).read()

s = open('index.html').read()
# fonts app ke andar rakho, taaki net na lage
for i, u in enumerate(re.findall(r'href="(https://fonts\.googleapis\.com[^"]+)"', s)):
    css = get(u).decode()
    for j, f in enumerate(re.findall(r'url\((https://[^)]+)\)', css)):
        open(f'{A}/f{i}_{j}.font', 'wb').write(get(f))
        css = css.replace(f, f'f{i}_{j}.font')
    open(f'{A}/f{i}.css', 'w').write(css)
    s = s.replace(u, f'f{i}.css')

BRIDGE = '''<script>
if (window.AndroidApp) {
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
}
</script>
'''
head, tag, tail = s.rpartition('</body>')
open(f'{A}/index.html', 'w').write(head + BRIDGE + tag + tail)
