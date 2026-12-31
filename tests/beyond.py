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
 if os.getenv('CAPTURE'): t.screenshot(path='/tmp/new6-'+k+'.png')
def state():return json.loads(t.evaluate("localStorage['legacy.career']"))
def load(c):
 t.evaluate("s=>localStorage.setItem('legacy.career',JSON.stringify(s))",c);t.reload();hit('gym')
def data(code):
 return json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
 import {fresh,advance,sign,settle,license,ready} from './src/career.ts'
 import {enter,tournamentOpen} from './src/competition.ts'
 const c=fresh("Theo Eldrik",0,1,2)
 """+code+";console.log(JSON.stringify(c))"]))
hit('settings');snap('settings')
t.locator('[data-opt=duration]').select_option('120')
hit('home');hit('quick');snap('quick');hit('fight');snap('intro');hit('fast')
assert '1:59' in t.locator('.timer').inner_text() or '2:00' in t.locator('.timer').inner_text()
t.keyboard.press('Escape');hit('home')
hit('new');hit('start');hit('tab1');hit('desk-skills');hit('dnext');hit('drow6');snap('skills');hit('dfocus')
assert state()['weeklyPlan']['focus']==6 and state()['day']==1
hit('tab0');hit('desk-people');snap('fans');hit('tab4');hit('desk-money');snap('money')
pro="for(let j=0;j<2;j++){sign(c,0);advance(c,80);settle(c,1,'Decision')}license(c,0);c.rep=c.pop=56;advance(c,9);"
load(data(pro))
hit('desk-talk');snap('dialog');hit('dreply1');snap('response');hit('desk-contacts');snap('contacts')
assert state()['chat']
hit('tab4');hit('desk-promoter');snap('agent');hit('desk-office');snap('office');hit('desk-brands');snap('brands')
hit('desk-mail')
n=next(i for i,x in enumerate(state()['mail']) if x['type']=='Sponsor')
hit('drow'+str(n));snap('pitch');hit('dyes')
assert state()['sponsor']
hit('tab4');hit('desk-brands');snap('endorse');hit('dpromo');assert state()['sponsor']['done']>=1
hit('tab2');hit('sign');hit('signConfirm');hit('desk-camp');hit('dplan2');snap('camp');assert state()['plan']==2
load(data(pro+"sign(c,0);advance(c,100);c.scale=66.6"))
hit('bout');snap('retry');hit('weighretry');hit('fast');t.keyboard.press('Escape');hit('gym');assert state()['checked']
load(data(pro+"sign(c,0);advance(c,100);c.scale=67.7"))
hit('bout');hit('weighcatch');hit('fast');t.keyboard.press('Escape');hit('gym');assert state()['penalty']>0
load(data(pro+"sign(c,0);advance(c,100);c.scale=70"))
hit('bout');t.once('dialog',lambda d:d.accept());hit('weighcancel');assert state()['contract']==None
import gzip
with gzip.open('tests/fixtures/v05-pro.json.gz') as g:old=json.load(g)
load(old)
a=state()
t.reload();hit("gym");assert state()==a
assert a['version']==4 and a['contract']==old['contract'] and a['cash']==old['cash']
hit('tab2');snap('v05')
assert not errors,errors
print('Duration, fans, dialogue, sponsors, promoter, specialty, 3 weigh outcomes and migration OK')
browser.close()
