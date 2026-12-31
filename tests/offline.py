import os,json,subprocess,urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright
URL=os.getenv('URL','http://127.0.0.1:4182')
files=[x for x in Path('dist').rglob('*') if x.is_file()]
for file in files:
 assert urllib.request.urlopen(URL+'/'+file.relative_to('dist').as_posix()).read()==file.read_bytes()
print('assets',len(files),'verified')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 t=b.new_page(viewport={'width':844,'height':390},has_touch=True)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto(URL)
 t.set_default_timeout(10000)
 t.locator('[data-action=new]').wait_for()
 assert 'V0.6' in t.locator('footer').inner_text()
 t.evaluate('navigator.serviceWorker.ready.then(()=>true)')
 t.context.set_offline(True); t.reload()
 def hit(k):t.locator('[data-action="'+k+'"]').first.tap()
 def state():return json.loads(t.evaluate("localStorage['legacy.career']"))
 hit('quick');hit('fight');hit('fast'); t.wait_for_timeout(650); t.keyboard.press('j');t.keyboard.press('Escape');hit('home')
 print('offline fight with production service worker OK')
 save=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
 import {fresh,advance,sign,license,settle} from './src/career.ts'
 const c=fresh()
 for(let i=0;i<2;i++){sign(c,0);advance(c,80);settle(c,1,'Decision')}
 license(c,0);sign(c,0);advance(c,80)
 settle(c,1,'TKO',{landed:37,thrown:42,damage:183,taken:144,downs:2})
 console.log(JSON.stringify(c))
 """]))
 t.evaluate('s=>localStorage.setItem("legacy.career",JSON.stringify(s))',save)
 t.reload();hit('gym');hit('tab5')
 t.locator('[data-field=move]').select_option('1')
 assert t.locator('[data-action=transfer]').is_disabled() and 'CEDERA' in t.locator('.toast').inner_text().upper()
 print('injury',state()['day'],state()['injury'],t.locator('.toast').inner_text())
 hit('tab0');hit('desk-time');hit('dadvance91');hit('tab5')
 t.locator('[data-field=move]').select_option('1')
 assert state()['day']>=state()['injury']
 t.once('dialog',lambda x:x.accept());hit('transfer')
 assert state()['div']==1
 print('rest and move OK',state()['day'])
 assert not errors,errors
 b.close()
