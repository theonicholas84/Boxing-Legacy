"""Production UI, save isolation, real-time exhibitions and career without game-state injection."""
import os,json
from playwright.sync_api import sync_playwright
p=sync_playwright().start()
browser=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
t=browser.new_page(viewport={'width':960,'height':540},has_touch=True)
errors=[]
t.on('pageerror',lambda e:(print('JS error',str(e)),errors.append(str(e))))
t.goto(os.getenv('URL','http://127.0.0.1:4182'))
def hit(k):
 t.locator('[data-action="'+k+'"]').click(timeout=5000)
def field(k,n):
 t.locator('[data-field="'+k+'"]').select_option(str(n),timeout=5000)
def shot(k):
 t.wait_for_timeout(220)
 if os.getenv('CAPTURE'): t.screenshot(path='/tmp/v6-'+k+'.png')
def state():
 return json.loads(t.evaluate("localStorage['legacy.career']"))
hit('new');t.locator('input').fill('Theo');field('div',3);field('stance',1);field('hair',1);field('style',2);shot('create');hit('start');shot('home')
hit('tab1');hit('advanceWeek');shot('train');hit('camp');shot('camp')
hit('tab3');field('division',8);field('org',2);shot('rank');hit('nextrank')
hit('tab4');hit('work');shot('cash')
hit('tab5');shot('profile');hit('tab2');shot('offer');hit('decline');hit('sign');hit('signConfirm');shot('signed');hit('skip')
assert state()['style']==2 and state()['xp']>0 and state()['contract']
t.evaluate('navigator.serviceWorker.ready.then(()=>true)')
t.context.set_offline(True)
t.reload();hit('gym');hit('home')
prev=state()
hit('quick');field('div',8);field('rounds',1);field('difficulty',0);field('arena',2);field('left',5);field('right',2)
shot('quick');hit('fight');hit('fast');t.wait_for_timeout(550);shot('fight')
t.keyboard.down('a');t.wait_for_timeout(290);t.keyboard.up('a');t.keyboard.press('q');t.wait_for_timeout(160);t.keyboard.press('j');shot('slip')
t.keyboard.press('Escape');hit('resume')
t.set_viewport_size({'width':740,'height':360})
shot('mobile')
session=t.context.new_cdp_session(t)
points=[]
for key in ['.stick','[data-key="6"]']:
 r=t.locator(key).bounding_box()
 points.append(dict(x=r['x']+r['width']*.7,y=r['y']+r['height']*.5,id=len(points)))
 session.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=points))
assert t.locator('.held').count()==1
session.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
def fight():
 t.evaluate("""window.auto=setInterval(()=>{let k=document.querySelector('.rise:not([hidden])')?'Enter':document.querySelector('.signal')?.textContent.includes('! ')?'q':'k';window.dispatchEvent(new KeyboardEvent('keydown',{key:k,code:k==='Enter'?'Enter':''}))},140)""")
 t.locator('section[data-phase="end"] .fast').wait_for(timeout=230000)
 t.evaluate("clearInterval(window.auto)")
 t.wait_for_timeout(1400);shot('ceremony');hit('fast');shot('result')
 print(t.locator('section').inner_text())
 before=state()
 hit('score0');shot('cards');assert t.locator('.ringsheet').is_visible()
 hit('scoreback')
 if t.locator('[data-action=replay]').count():
  hit('replay');shot('replay')
  t.wait_for_timeout(530);t.keyboard.press('Enter')
  assert t.locator('.resultlinks').is_visible()
  assert state()==before;print('replay OK')
fight()
assert state()==prev
hit('home');hit('gym');hit('bout');shot('weigh');hit('weighpass');shot('entry');hit('fast')
t.wait_for_timeout(1700);shot('careerfight')
fight()
c=state();assert not c['contract'] and c['am']['w']+c['am']['l']+c['am']['d']==1 and c['w']==0
assert not errors,errors
print('Quick Fight isolated. Career fight recorded. Offline, keyboard and touch OK.')
browser.close()
