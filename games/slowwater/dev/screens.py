"""Plays the game in a phone-sized Chrome. python3 screens.py [folder for screenshots]
Needs Playwright and Chrome. It serves the page itself and uses its own empty browser, so real saves are never touched."""
import sys, os, json, threading, functools, http.server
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
LATE = """()=>{const E=__sw.E,S=E.fresh(62,8);for(const g of E.goals(S))S.goals[g.id]=1;S.orders.push(null);S.oT.push(900);S.up={warm:3,water:3,plants:5,pond:5,nests:2,clutch:2,nursery:4,food:2,helper:1,inc:4,rack:1};S.turtles=[];for(let i=0;i<14;i++){S.turtles.push({id:i+1,s:i%6,k:(i*3)%5,g:i%5?1:.4,name:'T'+i,keep:false});S.book[i%6+'-'+(i*3)%5]=1}
S.turtles.push({id:90,s:7,k:0,g:1,name:'Solo',keep:false});S.book['7-0']=1;S.id=100;S.coins=5000;S.nests=[null,null,null];S.inc=[null,null,null,null,null,null];S.rack=[];for(let i=0;i<30;i++)S.rack.push({id:S.eggId++,s:i%8,k:(i*5)%8,w:40});S.stats={sold:9,earned:0,hatched:9,orders:0,bred:9};for(const f in E.FEATS)S.feats[f]=1;__sw.S=S;E.fillUp(S);S.inc[1].left=S.inc[2].left=0;E.breed(S,0,2,3)}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox'])
    pg = b.new_context(viewport={'width': 390, 'height': 740}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page()
    errors = []; pg.on('pageerror', lambda e: errors.append(str(e)))
    w = lambda t=700: pg.wait_for_timeout(t); ev = pg.evaluate; shot = lambda n: pg.screenshot(path=f'{OUT}/{n}.png')
    pg.goto(URL); w(); shot('1-new')
    # the first few minutes, in a pond whose first eggs don't need warmer water (some do)
    ev('__sw.S=__sw.E.fresh([...Array(99).keys()].slice(1).find(n=>{const w=__sw.E.world(n,10);return w.shell["0-1"]<3&&w.skin["0-1"]<3}))')
    pg.click('[data-k=nests]'); w(300); pg.click('.nest.none'); w(300); pg.click('[data-a=nest]'); w(300); ev('__sw.S.nests[0].left=.1'); w()
    ok('eggs move to the shelf by themselves', ev('__sw.S.rack.length') == 2)
    pg.click('[data-k=eggs]'); w(300); pg.click('.egg >> nth=0'); w(300); ev('__sw.S.inc[0].T=__sw.S.inc[0].left=60'); w(300); pg.click('.spot.on'); w(300); shot('2-stone'); ok('tapping a warming egg uses a warm stone', ev('__sw.S.stones') == 4 and ev('__sw.S.inc[0].left') < 46 and pg.locator('.spot b.in i').count() == 1); ev('__sw.S.inc[0].left=.1'); w(); pg.click('.spot.go'); w()
    ok('tapping a warm egg hatches it', pg.inner_text('#sheet h2') == 'It hatched!'); shot('2-hatched'); pg.click('#sheet [data-a=close]')
    ev("(()=>{const S=__sw.S;S.stats.sold=1;S.stats.bred=5;S.turtles.forEach(t=>t.g=1);S.rack=[{id:800,s:0,k:0,w:9}]})()"); pg.click('[data-a=shut]'); w(400); shot('2-tip'); ok('the comfort tip shows', 'better pond' in pg.inner_text('#tip')); f0 = ev('__sw.S.jar'); pg.click('#tip button'); w(400); ok('a tip can be closed, and costs no food', pg.locator('#tip').is_hidden() and ev('__sw.S.jar') >= f0)
    ev('__sw.save()'); pg.reload(); w(900); ok('and stays closed', pg.locator('#tip').is_hidden() and ev('__sw.S.stats.bred') == 5); pg.click('[data-k=nests]'); w(300)
    # halfway
    ev(LATE); pg.click('[data-a=shut]'); w(1200); shot('3-pond')
    for k in ('nests', 'eggs', 'turtles'): pg.click(f'[data-k={k}]'); w(400); shot('4-' + k)
    pg.click('.tt[data-id="90"]'); w(200); pg.click('#sheet [data-a=sell]'); w(600); ok('selling the last Starry asks first', pg.locator('[data-a=sellyes]').count() == 1 and ev('!!__sw.E.get(__sw.S,90)')); shot('5-last'); pg.click('[data-a=unsell]'); pg.click('#sheet [data-a=pairwith]') ; w(300); pg.keyboard.press('Escape')
    pg.click('[data-k=nests]'); w(300); pg.click('[data-a=busy]'); w(600); pg.click('[data-a=rest]'); w(300); ok('a nesting pair can be sent to rest', ev('__sw.S.nests[0]') is None)
    ev('__sw.S.coins=1e7'); pg.click('[data-tab=improve]'); pg.click('[data-a=up][data-u=inc]'); w(); shot('6-bought'); pg.click('#sheet [data-a=show]'); w(300); ok('"See it" opens the right drawer', ev("document.querySelector('#drawer').dataset.n") == 'eggs')
    n = ev('__sw.S.rack.length'); pg.click('[data-tab=market]'); w(200); pg.click('[data-a=buyt] >> nth=0'); w(200); ok('a bought egg goes to the shelf', ev('__sw.S.rack.length') == n + 1)
    # tags, parents, breeding again, the triangle and the heron
    ev(LATE); ev("(()=>{const S=__sw.S;S.inc=S.inc.map(()=>null);S.nests=[null,null,null];S.rack=[{id:900,s:2,k:1,w:9,p:[1,1,3,2]}];__sw.E.fillUp(S);S.inc[0].left=0;S.coins=1e6;S.orders[0]={s:0,k:null,m:2.5};S.orders[1]={s:6,k:null,m:2.5};S.id=1000})()"); pg.click('[data-tab=pond]'); w(300)
    if not pg.locator('.spot.go').count(): pg.click('[data-k=eggs]'); w(300)
    ok('an egg shows the pair that laid it', pg.locator('.spot.go .pa img').count() == 2)
    ev("(()=>{const S=__sw.S;for(let i=0;i<9;i++)S.rack.push({id:910+i,s:i%7,k:i%5,w:9,p:i%4?[i%5,1,2,i%4]:0});window.up=S.up;S.up={...S.up,warm:1,water:1};S.rack.push({id:930,s:7,k:7,w:9,p:0},{id:931,s:4,k:7,w:9,p:0},{id:932,s:7,k:4,w:9,p:0})})()"); w(400); shot('8-incubator'); ev("document.querySelector('#shelf').scrollIntoView()"); w(200); shot('8-eggs'); pg.locator('#shelf ~ .rack').screenshot(path=f'{OUT}/8-rack.png'); pg.locator('.key').screenshot(path=f'{OUT}/8-key.png'); ok('small and big icons', pg.locator('.egg .wi.xl').count() >= 3 and pg.locator('.egg .wi:not(.xl)').count() >= 2); ev('__sw.S.up=window.up'); w(400); n = pg.locator('.by button').count(); pg.click('.by button >> nth=1'); w(200); shot('8-by'); ok('the shelf can show one pair at a time', n > 2 and pg.locator('.egg').count() < 9 and pg.locator('.egg .pa').count() == pg.locator('.egg').count())
    k = ev("document.querySelector('.by [aria-pressed=true]').dataset.k"); pg.click('.egg.go >> nth=0'); w(200); ok('and the chosen egg goes in a warm spot', ev("__sw.S.inc.filter(Boolean).length") == 2 and ev("(()=>{const e=__sw.S.inc.filter(Boolean).at(-1);return[e.p[0]+'-'+e.p[1],e.p[2]+'-'+e.p[3]].sort().join('x')})()") == k)
    if pg.locator('.by').count(): pg.click('.by button >> nth=0'); w(200)
    pg.click('.egg >> nth=-1'); w(600); shot('8-egg'); pg.keyboard.press('Escape'); ev("(()=>{__sw.S.rack=[];__sw.S.inc=__sw.S.inc.map((e,i)=>i?null:e)})()"); w(400)
    ev("(()=>{const S=__sw.S;window.keep=[S.up.inc,S.inc];S.up.inc=6;S.inc=[0,1,2,3,4,5,6,7].map(i=>({id:950+i,s:0,k:0,left:i%2*50,T:60,p:[0,0,1,1]}))})()"); w(500); pg.set_viewport_size({'width': 390, 'height': 900}); w(300); pg.locator('.spots').screenshot(path=f'{OUT}/8-cups.png'); pg.set_viewport_size({'width': 390, 'height': 740}); ev("[__sw.S.up.inc,__sw.S.inc]=window.keep"); w(400)
    ev("(()=>{const S=__sw.S;S.turtles.push({id:S.id-1,s:2,k:1,g:1,name:'Twin',keep:false});S.orders[2]={s:null,k:1,m:2.5}})()")
    pg.click('.spot.go'); w(); pg.click('#sheet [data-w=sell]'); w(200); shot('8-tags'); ok('a hatchling is marked duplicate and wanted', 'Duplicate' in pg.inner_text('#sheet .news') and 'Any Sand skin' in pg.inner_text('#sheet .news')); ok('a hatchling can be marked Sell', ev('__sw.E.marked(__sw.S).length') == 1); pg.click('#sheet [data-w=keep]'); ok('Keep replaces Sell', ev('__sw.E.marked(__sw.S).length') == 0 and ev('__sw.E.get(__sw.S,1000).keep')); pg.click('#sheet [data-w=sell]'); pg.click('#sheet [data-a=close]')
    ev("__sw.S.turtles.filter(t=>t.id<4).forEach(t=>{t.g=1;__sw.E.mark(__sw.S,t.id,'sell')})"); pg.click('[data-k=turtles]'); w(400); shot('8-marked'); c = ev('__sw.S.turtles.length'); pg.click('[data-a=sellmarked]'); w(300); ok('one button sells the marked ones', ev('__sw.S.turtles.length') < c)
    pg.click('.tt[data-id="1000"]'); w(300); ok('the card shows both parents by kind', 'Pebble Sand' in pg.inner_text('.kin') and 'Sunray Clay' in pg.inner_text('.kin')); shot('8-parents'); pg.keyboard.press('Escape')
    pg.click('[data-tab=market]'); w(200); shot('8-market'); pg.click('[data-a=make][data-i="1"]'); w(300); shot('8-make'); pg.keyboard.press('Escape')
    pg.click('[data-tab=book]'); w(200); ev("document.querySelector('.grid .c.y:nth-of-type(n+3)').click()"); w(200); shot('8-book'); ok('a hatched turtle in the Book shows how to breed it', pg.locator('#main .how').count() == 1)
    ev("document.querySelector('[data-k=\"6-7\"]').click()"); w(200); ok('the heron is on unknown squares', pg.locator('[data-a=heron]').count() == 1); pg.click('[data-a=heron]'); w(300); shot('8-heron'); ok('she names a pairing', 'heron says' in pg.inner_text('.fore'))
    pg.click('[data-tab=cross]'); w(200); ok('the triangle has 36 squares', pg.locator('.grid.tri .c').count() == 36); pg.click('.grid.tri .c.can >> nth=2'); w(200); shot('8-triangle'); pg.click('[data-a=cxpair]'); w(300); shot('8-show'); pg.click('#sheet .tt >> nth=0'); w(200); shot('8-partner')
    ok('only fitting partners show, each marked new', pg.locator('#sheet .tt').count() >= 2 and pg.locator('#sheet .tt .nw').count() >= 1); pg.click('#sheet .tt:not(.on) >> nth=0'); pg.click('[data-a=nest]'); w(300); ok('and the pair can nest', ev('__sw.S.nests.filter(Boolean).length') == 1); pg.click('[data-tab=improve]')
    for q in ('market', 'cross', 'book'): pg.set_viewport_size({'width': 320, 'height': 560}); pg.click(f'[data-tab={q}]'); w(200); shot(f'9-{q}-320')
    pg.set_viewport_size({'width': 390, 'height': 740}); pg.click('[data-tab=improve]')
    ev("(()=>{const S=__sw.S,L=__sw.E.here(S).lan;S.lan={0:1,1:1};S.turtles=S.turtles.filter(t=>t.s!==L[1].s||t.k!==L[1].k);S.turtles.push({id:S.id++,s:L[0].s,k:L[0].k,g:1,name:'Glow',keep:false});S.book[L[0].s+'-'+L[0].k]=S.book[L[1].s+'-'+L[1].k]=1})()"); pg.click('[data-tab=book]'); w(300); ev("document.querySelector('[data-a=lanhow]').scrollIntoView({block:'center'})"); w(200); shot('8-lanterns'); ok('a dark lantern offers to breed its turtle', pg.locator('[data-a=lanhow]').count() == 1); pg.click('[data-a=lanhow]'); w(200)
    pg.click('[data-tab=pond]'); pg.click('[data-k=turtles]') if not pg.locator('#drawer .tt').count() else None; w(300); pg.click('.tt:has-text("Glow")'); w(200); pg.click('#sheet [data-a=sell]'); w(600); shot('8-glow'); ok('selling the only lantern turtle asks first', 'goes dark' in pg.inner_text('#sheet')); pg.keyboard.press('Escape'); pg.click('[data-tab=improve]')
    pg.click('[data-tab=pond]'); w(300)
    if pg.locator('[data-a=shut]').count(): pg.click('[data-a=shut]')
    w(4500); ev("__sw.S.turtles.forEach(t=>t.g=1)"); ev("__sw.S.jar=20"); [(pg.click('#foodbtn'), pg.mouse.click(4, 300)) for _ in range(3)]; w(200); shot('8-ripple'); ok('tapping with nobody hungry shows no message and keeps the food', pg.locator('#toast p').count() == 0 and ev('__sw.S.jar') == 20)
    ev("(()=>{const S=__sw.S;S.turtles[0].g=.05;S.jar=0;S.jT=0})()"); [pg.click('#foodbtn') for _ in range(3)]; w(200); ok('nor does an empty jar', pg.locator('#toast p').count() == 0)
    ev("(()=>{const t=__sw.S.turtles[0];t.name='Tiny';t.g=.05;t.keep=false;delete t.out})()"); pg.click('[data-k=turtles]'); w(300); pg.click('.tt:has-text("Tiny")'); w(300); shot('8-young'); ok('a young turtle has no Sell button, only a mark for later', pg.locator('#sheet [data-a=sell]').count() == 0 and pg.locator('#sheet [data-w=sell]').count() == 1); pg.keyboard.press('Escape'); pg.click('[data-tab=improve]')
    pg.click('[data-tab=pond]'); w(300); hid = "document.querySelector('#drawer').hidden"
    if ev(hid): pg.click('[data-k=eggs]'); w(300)
    ev("(()=>{const S=__sw.S;S.jar=5;S.jT=0;S.turtles[0].g=.05;for(const p of __sw.pos.values()){p.x=300;p.y=100}})()"); b4 = ev(hid); pg.mouse.click(60, 140); w(200); ok('tapping the water closes the drawer and drops no food', not b4 and ev(hid) and ev('__sw.S.jar') == 5)
    pg.click('[data-k=nests]'); w(300); ev("(()=>{for(const p of __sw.pos.values()){p.x=200;p.y=100}})()"); y = ev("document.querySelector('#pond').getBoundingClientRect().top"); pg.mouse.click(200, y + 100); w(200); ok('tapping a turtle closes it and opens the turtle', ev(hid) and pg.locator('#tname').count() == 1); pg.keyboard.press('Escape'); pg.click('[data-tab=improve]')
    # saves
    before = ev('JSON.stringify([__sw.S.book,__sw.S.rack.length])'); ev('__sw.save()'); pg.reload(); w(); ok('progress survives a reload', ev('JSON.stringify([__sw.S.book,__sw.S.rack.length])') == before)
    pg.click('[data-tab=improve]'); pg.click('[data-a=backup]'); w(200); code = pg.input_value('#bk'); pg.click('#sheet [data-a=close]'); pg.click('[data-a=reset]'); pg.click('[data-a=doreset]'); w(300); fresh = ev('Object.keys(__sw.S.book).length')
    pg.click('[data-tab=improve]'); pg.click('[data-a=restore]'); pg.fill('#rs', code); pg.click('[data-a=dorestore]'); w(300); ok('start over, then restore a backup', fresh == 2 and ev('Object.keys(__sw.S.book).length') > 2)
    # selling eggs, swapping, putting things away
    ev(LATE); ev('__sw.S.coins=9e4'); pg.click('[data-tab=pond]'); w(300)
    if not pg.locator('[data-a=eggpick]').count(): pg.click('[data-k=eggs]'); w(300)
    n = ev('__sw.S.rack.length'); pg.click('[data-a=eggpick]'); w(200); pg.click('.rack .egg >> nth=1'); w(150); ok('tapping picks an egg to sell instead of warming it', pg.locator('.egg.on').count() == 1 and ev('__sw.S.rack.length') == n); pg.click('[data-a=eggall]'); w(150); pg.click('[data-a=eggall]'); w(200); shot('10-eggsell'); m = pg.locator('.egg.on').count(); pg.click('[data-a=eggssell]'); w(200); ok('and sells them together', m > 1 and ev('__sw.S.rack.length') == n - m)
    pg.click('[data-tab=market]'); w(200); shot('10-market'); c = ev('__sw.S.coins'); pg.click('[data-a=swapegg] >> nth=0'); w(200); ok('a common egg can be swapped', ev('__sw.S.coins') <= c - 25)
    pg.click('[data-tab=improve]'); w(200); pg.click('.own [data-u=plants][data-i="1"]'); w(300); shot('10-thing'); pg.click('[data-a=away]'); w(200); ok('pond things can be put away', ev("!!__sw.S.hid.plants1") and pg.locator('.own .away').count() == 1); shot('10-improve'); pg.click('.own [data-u=plants][data-i="1"]'); w(200); pg.click('[data-a=show][data-go]'); w(300); ok('and put back', ev("!__sw.S.hid.plants1"))
    ev("(()=>{const S=__sw.S,g=S.turtles.filter(t=>t.g>=1).slice(0,4);S.up.helper=1;S.auto.repeat=true;S.nests=S.nests.map(()=>null);S.last=[];__sw.E.breed(S,0,g[0].id,g[1].id);S.last[1]={a:g[2].id,b:g[3].id,A:'x',B:'x'};while(__sw.E.rackFree(S)>1)S.rack.push({id:S.eggId++,s:7,k:7,w:9})})()"); pg.click('[data-tab=pond]'); w(300)
    if not pg.locator('.nests').count(): pg.click('[data-k=nests]'); w(300)
    shot('10-again'); ok('nests show which pairs go again', pg.locator('.again').count() == 1 and 'Again when' in pg.inner_text('.nests')); pg.click('.nest.wait'); w(200); shot('10-wait'); pg.click('[data-a=rest]'); w(200); ok('a waiting pair can be let go', ev('!__sw.S.last[1]')); ev("__sw.S.auto.repeat=false;__sw.S.last=[]")
    ev("(()=>{const S=__sw.S;S.goals={book8:1};S.up.plants=1;S.stats.orders=2;S.stats.fed=10;S.orders=[{s:null,k:null,m:2.5,p:[1,1]},{s:2,k:null,m:3,n:2},{s:null,k:1,m:1.5,egg:1}];S.turtles.push({id:S.id++,s:2,k:2,g:1,name:'Ringo'},{id:S.id++,s:2,k:2,g:1,name:'Bingo'},{id:S.id++,s:4,k:1,g:1,name:'Zed'},{id:S.id++,s:4,k:1,g:1,name:'Ned',p:[1,1,4,1]});__sw.draw(true)})()")
    for _ in range(6):
        if pg.locator('#sheet:not([hidden]) [data-a=close]').count(): pg.locator('#sheet:not([hidden]) [data-a=close]').last.click(); w(800)
    pg.click('[data-tab=market]'); w(300); shot('11-asks'); ok('new requests are described', all(x in pg.inner_text('#main') for x in ['A child of a Pebble Sand', 'Two with Ringed shells', 'for each', 'and an uncommon egg']))
    pg.click('[data-a=give][data-i="1"]'); w(800); ok('the page behind a pop-up stays put', ev("getComputedStyle(document.documentElement).overflowY") == 'hidden'); pg.locator('[data-a=giveit]').first.click(); w(300); ok('one of two given', ev('__sw.S.orders[1]&&__sw.S.orders[1].n===1'), ev('JSON.stringify(__sw.S.orders[1])'))
    ev("__sw.S.stats.orders=3"); w(1500); shot('11-goal'); ok('a goal gives its gift', 'Fill 3 requests' in pg.inner_text('#sheet'), pg.inner_text('#sheet')[:80])
    for _ in range(6):
        if pg.locator('#sheet:not([hidden]) [data-a=close]').count(): pg.locator('#sheet:not([hidden]) [data-a=close]').last.click(); w(800)
    pg.click('[data-tab=improve]'); w(300); pg.locator('.goal').first.scroll_into_view_if_needed(); shot('11-goals'); pg.click('[data-a=goals]'); w(200); ok('every goal can be seen', pg.locator('.goal').count() == 12)
    pg.locator('.track:has(h3:text-is("Nursery"))').scroll_into_view_if_needed(); shot('11-steps')
    ok('a two-object upgrade shows both', pg.locator('.track:has(h3:text-is("Nursery"))').locator('.pics img').count() == 2, pg.locator('.track:has(h3:text-is("Nursery"))').inner_text()[:90]); ev('__sw.S.coins=1e7'); w(300); pg.locator('[data-a=up][data-u=nursery]').click(); w(700); shot('11-both'); ok('and so does the pop-up after buying', pg.locator('#sheet .many img').count() == 2); pg.locator('#sheet [data-a=close]').last.click(); w(700)
    raw = []
    for t in ('book', 'cross', 'market', 'improve'):
        ev("__sw.S.feats.crosses=1;__sw.S.feats.book=1"); pg.click(f'[data-tab={t}]'); w(300); x = pg.inner_text('#main'); raw += [t] if '${' in x or 'undefined' in x or 'NaN' in x else []; full = 'All 56 found!' in x if t == 'cross' else True; raw += [] if full else ['badge']
    ok('no raw code shows on any screen, and the badge counts the crosses', not raw, str(raw)); pg.click('[data-tab=pond]'); w(200)
    ev("(()=>{const S=__sw.S;window.hold=S.turtles;window.nst=[S.nests,S.last];S.nests=S.nests.map(()=>null);S.last=[];S.turtles=[['Basil',5,6,1,1],['Acorn',5,3,1,1],['Otis',5,3,1],['Hugo',0,6,1,1],['Sandy',0,1,1],['Tot',1,1,.3,1]].map(([name,s,k,g,o],i)=>({id:9000+i,name,s,k,g,...(o?{out:1}:{})}));__sw.draw(true)})()"); w(300)
    if not pg.locator('.tg').count(): pg.click('[data-k=turtles]'); w(400)
    x = pg.inner_text('#drawer'); shot('13-stays'); ok('a marked turtle that stays is named, with the reason', 'Basil stays: your last Ember' in x and '1 marked turtle is still growing up.' in x and pg.locator('.tt .la', has_text='Stays').count() == 1, x[:160])
    ev("(()=>{__sw.S.turtles=window.hold;[__sw.S.nests,__sw.S.last]=window.nst;__sw.draw(true)})()"); w(200)
    # the next pond has 10 of each
    pg.evaluate("(()=>{window.kept=JSON.stringify(__sw.S);for(let i=0;i<7;i++)__sw.S.lan[i]=1;for(const f in __sw.E.FEATS)__sw.S.feats[f]=1;__sw.draw(true)})()"); w(300)
    for _ in range(6):
        if pg.locator('#sheet:not([hidden]) [data-a=close]').count(): pg.locator('#sheet:not([hidden]) [data-a=close]').last.click(); w(800)
    pg.click('[data-tab=book]'); w(300); pg.click('[data-a=nextask]'); w(800); pg.click('[data-a=donext]'); w(800)
    pg.click('[data-tab=book]'); w(300); ok('the next pond has 10 shells and 10 skins', ev('__sw.S.size') == 10 and pg.locator('.grid .c').count() == 100 and '/100' in pg.inner_text('#count')); shot('12-ten')
    pg.click('[data-tab=cross]'); w(300); ok('and 45 crosses of each', pg.locator('.grid .c').count() == 55 and '90 found' in pg.inner_text('#main')); ev("__sw.S=JSON.parse(window.kept)"); pg.click('[data-tab=pond]'); w(300)
    # an older save meets this version
    ev("(()=>{const S=JSON.parse(JSON.stringify(__sw.S));delete S.feats;delete S.hid;S.name='mark';for(let a=0;a<8;a++)for(let b=a+1;b<8;b++)S.xs[a+'-'+b]=S.xk[a+'-'+b]=0;S.coins=777;localStorage.setItem('slowwater.v1',JSON.stringify({S,t:Date.now()}));localStorage.setItem('slowwater.news','1.1')})()"); pg.evaluate("(()=>{const s=Storage.prototype.setItem;Storage.prototype.setItem=()=>{}})()"); raw = ev("localStorage.getItem('slowwater.v1')"); pg.reload(); w(900)
    ok('what is new shows once after an update', 'new' in pg.inner_text('#sheet h2')); shot('10-news'); ok('and the pond from before is kept', ev("JSON.parse(JSON.parse(localStorage.getItem('slowwater.before')).raw).S.coins") == 777); pg.click('#sheet [data-a=close]'); w(1800); ok('then the cheer for every cross', 'cross' in pg.inner_text('#sheet h2')); shot('10-cheer'); pg.click('#sheet [data-a=close]'); w(1500); ok('and nothing more', pg.locator('#sheet[hidden]').count() == 1)
    ev("__sw.S.coins=5;__sw.save()"); pg.click('[data-tab=improve]'); pg.click('[data-a=restore]'); w(200); shot('10-undo'); pg.click('[data-a=undo]'); w(300); ok('the kept pond can be brought back', ev('__sw.S.coins') >= 777); pg.reload(); w(900); ok('no second notice', not pg.locator('#sheet .nl').is_visible()); w(1800); pg.keyboard.press('Escape'); w(200)
    # saves: accents, older backups, time away, the keeper's switches, giving away a last turtle
    ok('a backup keeps accents and emoji', True if ev('''()=>{__sw.S.turtles[0].name='Zoë 🐢';__sw.draw(true);document.querySelector('[data-tab=improve]').click();document.querySelector('[data-a=backup]').click();window.bk=document.querySelector('#bk').value;document.querySelector('#sheet [data-a=close]').click();__sw.S.turtles[0].name='x';document.querySelector('[data-a=restore]').click();document.querySelector('#rs').value=bk;document.querySelector('[data-a=dorestore]').click();return __sw.S.turtles[0].name}''') == 'Zoë 🐢' else False)
    old = '''()=>{const S=__sw.E.fresh(77,8);for(const k of ['feats','hid','goals','shut','stones','sT','size','inc','last','rack'])delete S[k];S.sleep={'6-2':2};S.trader=[{s:0,k:1,cost:50}];document.querySelector('[data-a=restore]').click();document.querySelector('#rs').value=btoa(JSON.stringify({game:'slowwater',S}));document.querySelector('[data-a=dorestore]').click();const N=__sw.S;return N.seed===77&&N.size===8&&N.rack.length===2&&N.inc.length===2&&!!N.goals}'''
    ok('a very old backup is brought up to date', ev(old)); seed = ev('__sw.S.seed')
    ev('''()=>{document.querySelector('[data-a=restore]').click();document.querySelector('#rs').value=btoa(JSON.stringify({game:'other',S:__sw.E.fresh(5,8)}));document.querySelector('[data-a=dorestore]').click()}'''); ok('another game’s backup is refused', ev('__sw.S.seed') == seed); pg.keyboard.press('Escape')
    ev("(()=>{const S=__sw.S;S.up.helper=1;S.stats.bred=9;__sw.draw(true)})()"); pg.click('label:has(#sw-repeat)'); ok('the keeper’s switches work', ev('__sw.S.auto.repeat') is True); pg.click('label:has(#sw-repeat)')
    ev("(()=>{const S=__sw.S;S.turtles=[{id:S.id++,s:2,k:2,g:1,name:'Only'},{id:S.id++,s:0,k:0,g:1,name:'Two'}];S.orders[0]={s:2,k:null,m:2.5};__sw.draw(true)})()"); pg.click('[data-tab=market]'); w(200); pg.click('[data-a=give][data-i="0"]'); w(300); pg.click('[data-a=giveit]'); w(300); ok('giving a visitor your last asks first', pg.locator('[data-a=sellyes]').count() == 1 and ev('__sw.S.turtles.length') == 2); pg.keyboard.press('Escape')
    # 1.9: lanterns stay a mystery, choosing a pair stays still, Start over can be undone, food gets eaten
    ev(LATE); ev("(()=>{const S=__sw.S;S.lan={};S.ruled={};S.coins=1e7;S.nests=[null,null,null];for(const l of __sw.E.here(S).lan)delete S.book[l.s+'-'+l.k];__sw.draw(true)})()"); pg.click('[data-tab=book]'); w(300)
    lan = "document.querySelectorAll('#main section')[1]"; names = "(t=>[...__sw.E.names(__sw.S).s,...__sw.E.names(__sw.S).k].filter(n=>new RegExp('\\\\b'+n+'\\\\b').test(t.replace(/\\w+ lantern/g,''))))"
    ok('unlit lanterns name no shell or skin', ev(f"{names}({lan}.innerText).length") == 0 and ev(f"new Set([...{lan}.querySelectorAll('img')].map(i=>i.src)).size") == 1, ev(f"{names}({lan}.innerText)")); ev(f"{lan}.scrollIntoView()"); w(200); shot('15-lanterns')
    c = ev('__sw.S.coins'); pg.click('[data-a=heronlan][data-l="-1"]'); w(300); told = ev("Object.keys(__sw.S.ruled)"); ok('the heron sells a clue about one of them', len(told) == 1 and ev('__sw.S.coins') < c and ev(f"{names}({lan}.innerText).length") >= 1, told); shot('15-clue')
    ev("(()=>{const S=__sw.S;S.xs={};S.xk={};S.turtles.forEach(t=>t.g=t.id===3?.5:1);__sw.draw(true)})()"); pg.click('[data-tab=pond]'); w(200)
    if not pg.locator('.nest.none').count(): pg.click('[data-k=nests]'); w(300)
    ids = lambda: ev("[...document.querySelectorAll('#sheet .tg>*')].map(e=>+e.dataset.id||0)"); tags = lambda: ev("[...document.querySelectorAll('#sheet .tt .nw')].length")
    pg.click('.nest.none >> nth=0'); w(300); i0 = ids(); a, b2, c2 = i0[0], i0[3], i0[5]; tt = lambda i: pg.click(f'#sheet .tt[data-id="{i}"]'); tt(a); w(100); n = tags(); tt(b2); w(100); shot('15-pick'); m = tags(); tt(c2); w(100); ok('new tags stay with both turtles chosen, and after changing one', n > 3 and m == n and tags() == n and pg.locator('#sheet .tt.on').count() == 2, [n, m, tags()])
    ev("__sw.S.turtles.find(t=>t.id===3).g=1"); w(500); ok('a turtle that comes free goes at the end', ids() == i0 + [3]); ev(f"(()=>{{const S=__sw.S;S.turtles=S.turtles.filter(t=>t.id!=={a})}})()"); w(500); ok('one that leaves keeps its gap', ids() == [0] + i0[1:] + [3]); on = lambda: pg.locator('#sheet .tt.on').count()
    tt(b2); w(100); ok('and choosing goes on', on() == 2); tt(c2); w(100); ok('letting go of the first keeps the second', on() == 1 and tags() > 0); tt(i0[7]); w(100); pg.click('[data-a=nest]'); w(300); ok('the pair nests', ev('__sw.S.nests.filter(Boolean).length') == 1)
    ev("__sw.S.stats.hatched=9"); mine = ev('__sw.S.seed'); book = ev('JSON.stringify(__sw.S.book)'); over = lambda: (pg.click('[data-tab=improve]'), pg.click('[data-a=reset]'), w(200), pg.click('[data-a=doreset]'), w(300)); over(); first = ev('__sw.S.seed'); over(); ev('__sw.save()'); pg.reload(); w(700)
    for _ in range(4):
        if pg.locator('#sheet:not([hidden]) [data-a=close]').count(): pg.locator('#sheet:not([hidden]) [data-a=close]').last.click(); w(700)
    pg.click('[data-tab=improve]'); pg.click('[data-a=restore]'); w(200); shot('15-cleared'); pg.click('[data-a=uncleared][data-i="0"]'); w(300); ok('Start over can be undone, even after a second one', first != mine and ev('__sw.S.seed') == mine and ev('JSON.stringify(__sw.S.book)') == book)
    ev("(()=>{const S=__sw.S;S.turtles=[S.turtles[0]];S.turtles[0].g=.05;S.jar=10;S.nests=[null,null,null]})()"); pg.click('[data-tab=pond]'); w(300)
    if pg.locator('[data-a=shut]').count(): pg.click('[data-a=shut]')
    w(300); box = pg.locator('#pond').bounding_box(); late = 0
    for dx, dy in ((0, 13), (0, -13), (-8, 12), (3, 15)):
        f = ev('__sw.S.stats.fed'); ev("(()=>{const S=__sw.S,p=__sw.pos.get(S.turtles[0].id);S.turtles[0].g=.05;S.inc=S.inc.map(()=>null);p.x=150;p.y=200;p.a=0;Math.random0=Math.random;Math.random=()=>.5})()")
        ev(f"document.querySelector('#pond').dispatchEvent(new MouseEvent('click',{{clientX:{box['x']}+150+{dx}*3,clientY:{box['y']}+200+{dy}*3}}))"); ev(f"(()=>{{const p=__sw.pos.get(__sw.S.turtles[0].id);p.x=150+{dx}*2;p.y=200+{dy}*2;p.a=Math.atan2({dy},{dx})+Math.PI/2}})()"); w(2500); late += ev('__sw.S.stats.fed') == f; ev("Math.random=Math.random0")
    ok('food close beside a turtle gets eaten', not late, late)
    ev("(()=>{const S=__sw.S;S.coins=888888;S.size=10;for(let s=0;s<10;s++)for(let k=0;k<10;k++)S.book[s+'-'+k]=1;S.inc=S.inc.map(()=>null);S.auto.fill=false;S.up.helper=0;S.rack=[];for(let i=0;i<14;i++)S.rack.push({id:S.eggId++,s:0,k:0,w:9});__sw.draw(true)})()"); hd = []
    for W in (320, 360, 390):
        pg.set_viewport_size({'width': W, 'height': 700}); w(500); shot(f'15-narrow-{W}'); hd += [W] if ev("(()=>{const h=document.querySelector('header h1'),r=document.createRange();r.selectNodeContents(h);const b=h.nextElementSibling;return r.getBoundingClientRect().right>b.getBoundingClientRect().left||[...document.querySelectorAll('#dock span span')].some(e=>e.scrollWidth>e.clientWidth+1||e.closest('button').scrollHeight>e.closest('button').clientHeight+1)})()") else []
    ok('title and buttons are not cut off when full', not hd, hd); pg.set_viewport_size({'width': 390, 'height': 740})
    # two tabs, and saves that can't be read, each in its own empty browser
    c2 = b.new_context(viewport={'width': 390, 'height': 740}); c2.on('page', lambda q: q.on('pageerror', lambda e: errors.append('tabs: ' + str(e))))
    t1 = c2.new_page(); t1.goto(URL); t1.wait_for_timeout(500); t2 = c2.new_page(); t2.goto(URL); t2.wait_for_timeout(500)
    disk = lambda q: q.evaluate("JSON.parse(localStorage.getItem('slowwater.v1')).S.coins"); mark = lambda q, c: q.evaluate(f"(()=>{{__sw.S.coins={c};__sw.save()}})()")
    mark(t2, 7001); t1.wait_for_timeout(4600); ok('an old tab takes up the newer pond', disk(t1) == 7001 and t1.evaluate('__sw.S.coins') == 7001)
    mark(t1, 7002); t2.evaluate("document.querySelector('[data-tab=market]').click()"); ok('and the other way, even mid-tap', t2.evaluate('__sw.S.coins') == 7002 and disk(t2) == 7002)
    t2.evaluate("(()=>{document.querySelector('[data-tab=improve]').click();document.querySelector('[data-a=reset]').click();document.querySelector('[data-a=doreset]').click()})()"); seed = t2.evaluate('__sw.S.seed'); t1.wait_for_timeout(4600); ok('starting over in one tab stays started over', t1.evaluate('__sw.S.seed') == seed and t1.evaluate("JSON.parse(localStorage.getItem('slowwater.v1')).S.seed") == seed)
    mark(t2, 7003); t1.evaluate("(()=>{const o=JSON.parse(localStorage.getItem('slowwater.v1'));delete o.n;o.S.coins=1;localStorage.setItem('slowwater.v1',JSON.stringify(o))})()"); t2.wait_for_timeout(4600); ok('a tab still running an older version never wins', t2.evaluate('__sw.S.coins') >= 7003 and disk(t2) >= 7003); t1.close()
    t2.evaluate("(()=>{const S=__sw.S;S.turtles[0].g=1;S.clock=0;__sw.save();window.s=JSON.parse(localStorage.getItem('slowwater.v1'));s.t-=7200e3;s.n+=1e6;Storage.prototype.setItem.call(localStorage,'slowwater.v1',JSON.stringify(s));Storage.prototype.setItem=()=>{}})()"); t2.reload(); t2.wait_for_timeout(600); ok('two hours away count after a reload', t2.evaluate('__sw.S.clock') >= 7190)
    good = t2.evaluate("(()=>{const o=JSON.parse(localStorage.getItem('slowwater.v1'));o.S.coins=4242;return JSON.stringify(o)})()"); t2.close(); c2.close()
    for name, raw in (('cut short', good[:len(good) // 2]), ('an empty pond', '{"S":{},"t":1}'), ('a pond with a broken part', good.replace('"orders":[', '"orders":5,"was":['))):
        c3 = b.new_context(viewport={'width': 390, 'height': 740}); d = c3.new_page(); d.on('pageerror', lambda e: errors.append('damaged: ' + str(e))); d.add_init_script("if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('slowwater.v1'," + json.dumps(raw) + ");localStorage.setItem('slowwater.news','1.0');localStorage.setItem('slowwater.before',JSON.stringify({raw:" + json.dumps(good) + ",d:'May 1'}))}")
        d.goto(URL); d.wait_for_timeout(4600); d.keyboard.press('Escape'); same = d.evaluate("localStorage.getItem('slowwater.v1')") == raw; told = 'won’t open' in d.inner_text('#sheet'); keep = d.evaluate("JSON.parse(localStorage.getItem('slowwater.before')).d") == 'May 1'
        d.screenshot(path=f'{OUT}/14-lost.png'); d.click('[data-a=lostold]'); d.wait_for_timeout(300); back = d.evaluate('__sw.S.coins') >= 4242 and d.evaluate("localStorage.getItem('slowwater.v1.unread')") == raw; d.reload(); d.wait_for_timeout(500)
        ok(f'a save {name}: kept, explained, and the earlier pond comes back', same and told and keep and back and d.evaluate('__sw.S.coins') >= 4242, str([same, told, keep, back])); c3.close()
    c3 = b.new_context(); d = c3.new_page(); d.add_init_script("if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('slowwater.v1','{')}"); d.goto(URL); d.wait_for_timeout(900); d.click('[data-a=lostnew]'); d.wait_for_timeout(300); d.reload(); d.wait_for_timeout(500); ok('or a new pond can be started, and saves', d.locator('[data-a=lostnew]').count() == 0 and d.evaluate("localStorage.getItem('slowwater.v1.unread')") == '{' and d.evaluate('__sw.S.turtles.length') == 2); c3.close()
    # sizes
    for W, H in ((320, 560), (390, 640), (412, 915), (844, 390), (1100, 850)):
        pg.set_viewport_size({'width': W, 'height': H}); fits = []
        for t in ('book', 'cross', 'market', 'improve', 'pond'): pg.click(f'[data-tab={t}]'); w(150); fits.append(ev('document.documentElement.scrollWidth') <= W)
        cut = ev("[...document.querySelectorAll('#dock span span')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)")
        ok(f'fits {W}x{H}', all(fits) and not cut and not ev('document.documentElement.scrollHeight>innerHeight'), cut or ''); shot(f'7-{W}')
    ok('no page errors', not errors, errors or ''); b.close()
print('Screenshots in', OUT); sys.exit(bool(bad))
