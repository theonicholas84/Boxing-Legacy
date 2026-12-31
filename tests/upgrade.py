"""V0.1 storage compatibility, control changes and frame pacing in Chromium."""
import os,json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 t=b.new_page(viewport={'width':844,'height':390},has_touch=True)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto(os.getenv('URL','http://127.0.0.1:4182'))
 save=dict(version=1,name="Legacy",glove=3,shorts=4,stats=[61,64,70,77],day=9,hour=14,energy=50,w=3,l=1,d=0,ko=2,xp=435,cash=1420,level=3)
 t.evaluate('s=>localStorage.setItem("legacy.career",JSON.stringify(s))',save)
 t.reload()
 def click(action): t.locator('[data-action="'+action+'"]').click(timeout=4500)
 click('settings')
 t.locator('[data-opt=difficulty]').select_option('2')
 click('home');click('gym');click('tab2')
 a=t.evaluate('JSON.parse(localStorage["legacy.career"])')
 assert a['version']==4 and a['stance']=='Orthodox' and a['pro']
 for k in ['w','l','d','xp','ko','day','energy','cash','name','shorts','glove']:assert a[k]==save[k],k
 assert a['stats']==save['stats']+[45,45]
 click('sign');click('signConfirm');click('skip');click('bout');click('weighpass');click('fast');t.wait_for_timeout(500)
 t.keyboard.press('Space')
 assert 'BADAN' in t.locator('.target').inner_text().upper()
 t.locator('.target').tap()
 assert 'KEPALA' in t.locator('.target').inner_text().upper()
 t.evaluate("""() => {
 let start=performance.now(),frames=0
 const raf=now=>{frames++;window.rate=frames*1000/(now-start);requestAnimationFrame(raf)}
 requestAnimationFrame(raf)
 }""")
 for key in ['a','j','k','l','d','i','s']*3:
  t.keyboard.press(key)
  t.wait_for_timeout(235)
 print('RAF/s', t.evaluate('window.rate'))
 t.keyboard.press('Escape');click('gym');click('home')
 a=t.evaluate('JSON.parse(localStorage["legacy.career"])')
 assert a['w']==3 and a['contract']['date']==a['day']
 assert not errors,errors
 print('V0.1 save retained; keyboard, touch, Pro and pause passed')
