"""Inspect the production UI using touch and selectable calendar actions."""
import os,json,subprocess
from playwright.sync_api import sync_playwright
pw=sync_playwright().start()
browser=pw.chromium.launch(executable_path=os.getenv("CHROME"),args=['--no-sandbox'])
t=browser.new_page(viewport={'width':844,'height':390},has_touch=True)
t.set_default_timeout(4500)
errors=[]
t.on('pageerror',lambda e:(print(e),errors.append(str(e))))
t.goto(os.getenv('URL','http://127.0.0.1:4182'))
def hit(k): t.locator('[data-action="'+k+'"]').first.tap()
def field(k,n): t.locator('[data-field="'+k+'"]').select_option(str(n))
def snap(k):
 t.wait_for_timeout(190)
 print(k, t.evaluate("""Array.from(document.querySelectorAll('.hub article,.ribbon,.formgrid,.maker .weigh')).filter(x=>x.scrollHeight>x.clientHeight+3||x.scrollWidth>x.clientWidth+3).map(x=>[x.className,x.scrollWidth-x.clientWidth,x.scrollHeight-x.clientHeight])"""))
 if os.getenv('CAPTURE'): t.screenshot(path='/tmp/world-'+k+'.png')
def state():return json.loads(t.evaluate("localStorage['legacy.career']"))
hit('new');field('age',4);field('nation',1);field('div',8);t.locator('input').fill('Theo');snap('create');hit('start');snap('home')
assert state()['age']==22 and state()['nation']=='JP'
hit('desk-mail');snap('mail');hit('dyes');hit('desk-tree');snap('tree');hit('desk-back');snap('contract')
hit('tab1');hit('desk-weight');snap('weight');hit('desk-promoter');snap('promoter');hit('dall');snap('roster')
hit('tab2');hit('desk-events');hit('drow4');snap('events');hit('desk-amrank');snap('amrank')
hit('tab3');snap('rank');hit('desk-scout');snap('scout');hit('desk-belts');field('bookdiv',6);field('bookorg',2);snap('belt')
hit('desk-pound');snap('pound');hit('desk-fame');snap('fame')
hit('tab5');hit('desk-identity');snap('profile');hit('tab0');hit('desk-time');hit('dadvance91');snap('time')
hit('tab2');hit('sign');hit('signConfirm');hit('skip');hit('bout');hit('weighpass');hit('fast');t.wait_for_timeout(350);snap('fight')
t.keyboard.down('a');t.wait_for_timeout(410);snap('back');t.keyboard.up('a')
t.keyboard.down('d');t.wait_for_timeout(380);snap('forward');t.keyboard.up('d');t.keyboard.press('l');t.wait_for_timeout(240);snap('hook')
t.keyboard.press('Escape');hit('gym')
def load(c):
 t.evaluate("s=>localStorage.setItem('legacy.career',JSON.stringify(s))",c);t.reload();hit('gym')
def data(code):
 return json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
 import {fresh,advance,sign,settle,license,ready} from './src/career.ts'
 import {enter,tournamentOpen} from './src/competition.ts'
 const c=fresh("Theo Eldrik",0,1,2)
 """+code+";console.log(JSON.stringify(c))"]))
load(data("advance(c,7280)"))
hit('desk-news');snap('news');hit('tab3');snap('rank20');hit('desk-belts');snap('book20');hit('dnext');hit('desk-fame');snap('hof');hit('desk-records');snap('records')
load(data("for(let i=0;i<=6;i++){enter(c,i);while(tournamentOpen(c)){sign(c,0);advance(c,3200);settle(c,1,'Decision')}}"))
hit('tab2');hit('desk-promoter');hit('drow2');hit('dterms');snap('deal');hit('dagree');snap('pro')
assert state()['agency']==2 and state()['pro'] and state()['management']['split']==18
hit('tab0');hit('desk-mail');snap('inbox');hit('tab1');hit('desk-weight');field('move',5);snap('up')
t.once('dialog',lambda dlg:dlg.accept());hit('transfer')
assert state()['div']==5
import gzip
with gzip.open('tests/fixtures/v04-champion.json.gz') as stream:old=json.load(stream)
load(old);hit('tab2');snap('migration')
assert state()['version']==4 and state()['contract']==old['contract']
load(data('advance(c,364)'));hit('tab5');hit('desk-identity')
t.once('dialog',lambda dlg:dlg.accept());hit('dretire');hit('tab0');snap('retired')
assert state()['retired']
assert not errors,errors
print("World UI controls OK")
browser.close()
