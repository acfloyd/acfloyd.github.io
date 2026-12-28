"""Plays the game in a phone-sized Chrome. python3 screens.py [folder for screenshots]
Needs Playwright and Chrome. It serves the page itself and uses its own empty browser, so real saves are never touched."""
import sys, os, threading, functools, http.server
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/slowwater'; os.makedirs(OUT, exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=os.path.dirname(HERE)))
threading.Thread(target=srv.serve_forever, daemon=True).start(); URL = f'http://127.0.0.1:{srv.server_port}/index.html'
bad = []
def ok(name, good, info=''):
    print('ok  ' if good else 'FAIL', name, info); good or bad.append(name)
# a pond about halfway through the game
LATE = """()=>{const E=__sw.E,S=E.fresh(62);S.up={warm:3,water:3,plants:5,pond:5,nests:2,clutch:2,nursery:4,food:2,helper:1,inc:4,rack:1};S.turtles=[];for(let i=0;i<14;i++){S.turtles.push({id:i+1,s:i%6,k:(i*3)%5,g:i%5?1:.4,name:'T'+i,keep:false});S.book[i%6+'-'+(i*3)%5]=1}
S.turtles.push({id:90,s:7,k:0,g:1,name:'Solo',keep:false});S.book['7-0']=1;S.id=100;S.coins=5000;S.nests=[null,null,null];S.inc=[null,null,null,null,null,null];S.rack=[];for(let i=0;i<30;i++)S.rack.push({id:S.eggId++,s:i%8,k:(i*5)%8,w:40});S.stats={sold:9,earned:0,hatched:9,orders:0,bred:9};__sw.S=S;E.fillUp(S);S.inc[1].left=S.inc[2].left=0;E.breed(S,0,2,3)}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox'])
    pg = b.new_context(viewport={'width': 390, 'height': 740}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page()
    errors = []; pg.on('pageerror', lambda e: errors.append(str(e)))
    w = lambda t=700: pg.wait_for_timeout(t); ev = pg.evaluate; shot = lambda n: pg.screenshot(path=f'{OUT}/{n}.png')
    pg.goto(URL); w(); shot('1-new')
    # the first few minutes
    pg.click('[data-k=nests]'); w(300); pg.click('.nest.none'); w(300); pg.click('[data-a=nest]'); w(300); ev('__sw.S.nests[0].left=.1'); w()
    ok('eggs move to the shelf by themselves', ev('__sw.S.rack.length') == 2)
    pg.click('[data-k=eggs]'); w(300); pg.click('.egg >> nth=0'); w(300); ev('__sw.S.inc[0].left=.1'); w(); pg.click('.spot.go'); w()
    ok('tapping a warm egg hatches it', pg.inner_text('#sheet h2') == 'It hatched!'); shot('2-hatched'); pg.click('#sheet [data-a=close]')
    # halfway
    ev(LATE); pg.click('[data-a=shut]'); w(1200); shot('3-pond')
    for k in ('nests', 'eggs', 'turtles'): pg.click(f'[data-k={k}]'); w(400); shot('4-' + k)
    pg.click('.tt[data-id="90"]'); w(200); pg.click('#sheet [data-a=sell]'); w(600); ok('selling the last Starry asks first', pg.locator('[data-a=sellyes]').count() == 1 and ev('!!__sw.E.get(__sw.S,90)')); shot('5-last'); pg.click('[data-a=unsell]'); pg.click('#sheet [data-a=pairwith]') ; w(300); pg.keyboard.press('Escape')
    pg.click('[data-k=nests]'); w(300); pg.click('[data-a=busy]'); w(600); pg.click('[data-a=rest]'); w(300); ok('a nesting pair can be sent to rest', ev('__sw.S.nests[0]') is None)
    ev('__sw.S.coins=1e7'); pg.click('[data-tab=improve]'); pg.click('[data-a=up][data-u=inc]'); w(); shot('6-bought'); pg.click('#sheet [data-a=show]'); w(300); ok('"See it" opens the right drawer', ev("document.querySelector('#drawer').dataset.n") == 'eggs')
    n = ev('__sw.S.rack.length'); pg.click('[data-tab=market]'); w(200); pg.click('[data-a=buyt] >> nth=0'); w(200); ok('a bought egg goes to the shelf', ev('__sw.S.rack.length') == n + 1)
    # saves
    before = ev('JSON.stringify([__sw.S.book,__sw.S.rack.length])'); ev('__sw.save()'); pg.reload(); w(); ok('progress survives a reload', ev('JSON.stringify([__sw.S.book,__sw.S.rack.length])') == before)
    pg.click('[data-tab=improve]'); pg.click('[data-a=backup]'); w(200); code = pg.input_value('#bk'); pg.click('#sheet [data-a=close]'); pg.click('[data-a=reset]'); pg.click('[data-a=doreset]'); w(300); fresh = ev('Object.keys(__sw.S.book).length')
    pg.click('[data-tab=improve]'); pg.click('[data-a=restore]'); pg.fill('#rs', code); pg.click('[data-a=dorestore]'); w(300); ok('start over, then restore a backup', fresh == 2 and ev('Object.keys(__sw.S.book).length') > 2)
    # sizes
    for W, H in ((320, 560), (390, 640), (412, 915), (844, 390), (1100, 850)):
        pg.set_viewport_size({'width': W, 'height': H}); fits = []
        for t in ('book', 'cross', 'market', 'improve', 'pond'): pg.click(f'[data-tab={t}]'); w(150); fits.append(ev('document.documentElement.scrollWidth') <= W)
        cut = ev("[...document.querySelectorAll('#dock span span')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)")
        ok(f'fits {W}x{H}', all(fits) and not cut and not ev('document.documentElement.scrollHeight>innerHeight'), cut or ''); shot(f'7-{W}')
    ok('no page errors', not errors, errors or ''); b.close()
print('Screenshots in', OUT); sys.exit(bool(bad))
