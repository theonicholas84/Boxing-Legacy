"""Live Chromium test on the packaged build. No game-state overrides."""
import os, json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.getenv("CHROME"),args=['--no-sandbox'])
 t=browser.new_page(viewport={'width':844,'height':390},has_touch=True)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto(os.getenv('URL','http://127.0.0.1:4182'))
 def hit(k):t.locator('[data-action="'+k+'"]').click(timeout=5000)
 def shot(name):
  if os.getenv('CAPTURE'):t.screenshot(path='/tmp/'+name+'.png')
 hit('new');t.locator('[data-field=stance]').select_option('1');hit('start')
 assert t.evaluate('JSON.parse(localStorage["legacy.career"]).stance')=='Southpaw'
 hit('stance');t.reload();hit('gym')
 assert t.locator('[data-action=stance]').inner_text().upper().startswith("ORTHODOX")
 hit('home');hit('quick');hit('quickstance');t.locator('[data-field=right]').select_option('2');hit('fight');hit('fast')
 t.wait_for_timeout(1450)
 assert not t.locator('.rise').is_visible()
 session=t.context.new_cdp_session(t)
 def point(sel,i):
  r=t.locator(sel).bounding_box()
  return dict(x=r['x']+r['width']/2,y=r['y']+r['height']/2,id=i)
 def touch(kind,points):session.send("Input.dispatchTouchEvent",dict(type="touch"+kind,touchPoints=points))
 stick=point('.stick',0);block=point('[data-key="6"]',1)
 touch('Start',[stick]);stick['x']+=36;stick['y']-=23
 touch('Move',[stick]);touch('Start',[stick,block]);t.wait_for_timeout(510);shot('multi')
 assert 'translate' in t.locator('.stick div').get_attribute('style')
 assert t.locator('[data-key="6"].held').count()==1
 touch('End',[])
 t.keyboard.press('q');t.wait_for_timeout(160);t.keyboard.press('j');t.wait_for_timeout(260);t.keyboard.press('k')
 t.keyboard.down('d');t.wait_for_timeout(220);t.keyboard.up('d')
 t.locator('[data-key="8"].ready').wait_for(timeout=14000)
 for i in range(30):
  t.keyboard.press('c')
  if t.locator('.notice').inner_text()=='CLINCH':break
  t.wait_for_timeout(90)
 assert t.locator('.notice').inner_text()=='CLINCH'
 t.wait_for_timeout(830);shot('ref')
 t.wait_for_timeout(1100)
 assert 'S' in t.locator('[data-key="8"]').inner_text().upper()
 print('Stance, multi-touch, dodge, footwork, clinch OK')
 t.locator(".rise").wait_for(timeout=90000);shot('down')
 for j in range(40):
  if not t.locator('.rise').is_visible():break
  if j%2:t.keyboard.press('Enter')
  else:t.locator('.rise button').tap()
  t.wait_for_timeout(165)
 assert 'BANGKIT' in t.locator('.notice').inner_text().upper()
 t.wait_for_timeout(1300);assert not t.locator('.rise').is_visible()
 print('Get up OK',j,'inputs',errors)
 assert not errors
 browser.close()
