"""Run with a production server on localhost and Playwright for Python."""
import os,json
from playwright.sync_api import sync_playwright
p=sync_playwright().start()
browser=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
t=browser.new_page(viewport={'width':960,'height':540},has_touch=True)
errors=[]
t.on('pageerror',lambda e:errors.append(str(e)))
t.goto(os.getenv('URL','http://127.0.0.1:4182'))
def hit(k):
 t.locator('[data-action="'+k+'"]').click(timeout=4500)
def shot(k):
 t.wait_for_timeout(300)
 if os.getenv('CAPTURE'): t.screenshot(path='/tmp/'+k+'.png')
def state():
 return json.loads(t.evaluate("localStorage['legacy.career']"))
hit('new');t.locator('input').fill('Theo');hit('start');hit('t0')
assert state()['stats'][0]==49
t.evaluate('navigator.serviceWorker.ready.then(()=>true)')
t.context.set_offline(True)
t.reload();hit('gym');hit('rest')
assert state()['energy']==100
for j in range(3):
 for i in range(4):hit('t0')
 hit('rest')
hit('career');hit('fight')
t.wait_for_timeout(1500);shot('fight')
t.keyboard.press('j');t.wait_for_timeout(150)
t.keyboard.press('Escape');hit('resume')
t.set_viewport_size({'width':740,'height':360})
shot('mobile')
pad=t.locator('[data-key]')
for i in range(8):
 r=pad.nth(i).bounding_box()
 assert r['x']>=0 and r['x']+r['width']<=740 and r['y']+r['height']<=360
session=t.context.new_cdp_session(t)
points=[]
for key in ['6','1']:
 r=t.locator('[data-key="'+key+'"]').bounding_box()
 points.append(dict(x=r['x']+15,y=r['y']+15,id=len(points)))
 session.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=points))
assert t.locator('.held').count()==2
session.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
t.evaluate("""window.auto=setInterval(()=>{let k=document.querySelector('.signal')?.textContent.includes('! ')?'a':'k';window.dispatchEvent(new KeyboardEvent('keydown',{key:k}))},100)""")
t.locator('[data-action="selectAgain"]').wait_for(timeout=245000)
shot('end')
print(t.locator('section').inner_text(),state(),errors)
assert state()['w']+state()['l']+state()['d']==1
hit('gym');hit('home');hit('quick');hit('next');hit('fight');t.wait_for_timeout(1400)
hit('pause');hit('home');assert not errors,errors
browser.close()
