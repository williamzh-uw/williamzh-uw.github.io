"""Bundle src/ and the prepared assets into one HTML file. Usage: build.py <asset dir> <out.html>"""
import sys, re, os, io, glob, base64
from PIL import Image, ImageOps
A, OUT = sys.argv[1:3]
S = os.path.dirname(os.path.abspath(__file__))
rd = lambda p: open(p, encoding='utf-8').read()
b64 = lambda b: base64.b64encode(b).decode()
ALT = dict(x42='The finished robot on the practice field', x43='Mirror, 360° camera, front camera and ultrasonic sensors', x44='The 360° camera view: blue goal and ball boxed in red, robot masked in green',
  x45='Inside the chassis: motors, booster capacitors and wiring', x46='Front of the robot with the dribbler roller', x47='Teensy 4.1 shield with its buttons and LEDs', x48='Light ring lit up under the base plate', x49='Front camera view with the ball highlighted',
  x55='PCB layout of the circular light sensor', x56='Silkscreen of the Teensy shield connectors', x57='Schematic of the Teensy 4.1 shield',
  x66='The complete robot with the launcher level', x70='The launcher pitched up', x68='AI Vision Sensor and distance sensor at the front', x67='Rubber bands held on their printed anchors', x69='Trigger tee at the back of the launcher', x71='One rail guide and its rubber bands',
  x76='CAD model of the four-sided crossbow frame', x72='Cross section of the launching mechanism', x77='Slider and railing diagram',
  x35='The NeuroTracker with its launcher, servos and electronics', x38='Launcher and gear train, close up', x36='Raspberry Pi 5 with cooling and camera', x37='Snap-fit parts of the third prototype',
  x61='SquirrelTank, with its parts labelled', x62='A squirrel detected at 0.68 confidence', x63='A squirrel behind a fern detected at 0.26 confidence', flappy='', uav='')
ROT = dict(x46=-90, x47=180, x48=-90, x49=180)  # as placed in the PDF
def src(k):
    if k.startswith('v-'): return 'data:image/jpeg;base64,' + b64(open(f'{A}/vid/{k[2:]}.jpg', 'rb').read())
    p = (glob.glob(f'{A}/pdf/{k}.*') + glob.glob(f'{A}/shots/{k}.*'))[0]
    if k in ROT:
        im = Image.open(p).convert('RGB').rotate(ROT[k], expand=True); f = io.BytesIO(); im.save(f, 'JPEG', quality=92); raw, m = f.getvalue(), 'jpeg'
    elif p.endswith('.png'):
        im = Image.open(p).convert('RGB'); f = io.BytesIO(); im.save(f, 'WEBP', quality=90); raw, m = f.getvalue(), 'webp'
    else: raw, m = open(p, 'rb').read(), 'jpeg'
    return f'data:image/{m};base64,' + b64(raw)
img = lambda k: f'<img src="{src(k)}" alt="{ALT[k]}">'
h = rd(f'{S}/index.html')
h = re.sub(r'\{\{IMG:([\w-]+)\}\}', lambda m: img(m[1]), h)
h = re.sub(r'\{\{SRC:([\w-]+)\}\}', lambda m: src(m[1]), h)
h = re.sub(r'\{\{GAL:([^}]+)\}\}', lambda m: ''.join(f'<button type="button" aria-label="Open photo: {ALT[k]}">{img(k)}</button>' for k in m[1].split()), h)
data = ''.join(f'<script type="application/json" id="d-{k}">{rd(f"{A}/work/{k}.json")}</script>' for k in ('robot', 'bow'))
data += ''.join(f'<script type="text/plain" id="vid-{k}">{b64(open(f"{A}/vid/{k}.mp4", "rb").read())}</script>' for k in ('field', 'game1', 'game2', 'shield', 'vex'))
t = rd(f'{A}/dl/three/package/build/three.module.min.js')
m = re.search(r'export\s*\{([^}]*)\}\s*;?\s*$', t)
ex = ','.join((lambda p: f'{p[-1]}:{p[0]}')(e.strip().split(' as ')) for e in m[1].split(','))
three = '/* three.js r160, MIT License, https://threejs.org */window.THREE=(()=>{' + t[:m.start()] + f'\nreturn{{{ex}}}}})();'
css = rd(f'{S}/style.css')
font = lambda f: b64(open(glob.glob(f'{A}/dl/fonts/**/{f}', recursive=True)[0], 'rb').read())
css = f"@font-face{{font-family:Archivo;font-weight:100 900;font-stretch:62% 125%;src:url(data:font/woff2;base64,{font('archivo-latin-standard-normal.woff2')}) format('woff2')}}@font-face{{font-family:'JetBrains Mono';font-weight:100 800;src:url(data:font/woff2;base64,{font('jetbrains-mono-latin-wght-normal.woff2')}) format('woff2')}}\n" + css
js = '"use strict";\n' + '\n'.join(rd(f'{S}/{f}.js') for f in ('core', 'firmware', 'robocup', 'others'))
for k, v in dict(CSS=css, DATA=data, THREE=three, JS=js).items():
    assert '</script' not in v or k == 'DATA', k
    h = h.replace('{{' + k + '}}', v)
assert '{{' not in re.sub(r'<script.*?</script>|<style.*?</style>', '', h, flags=re.S)
open(OUT, 'w', encoding='utf-8').write(h)
print(OUT, round(os.path.getsize(OUT) / 1e6, 2), 'MB')
