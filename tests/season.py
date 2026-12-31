"""Pre-match save fixtures generated via season APIs. Play the title bout via keyboard only."""
import json, os, subprocess
from playwright.sync_api import sync_playwright
def season(n):
 return json.loads(subprocess.check_output(['node','--experimental-strip-types','--input-type=module','-e',"""
 import {fresh,sign,settle,advance,license,offers,train} from './src/career.ts'
 import {held} from './src/ranking.ts'
 const c=fresh('Theo Eldrik',2,4,0,7272)
 for(let j=0;j<2;j++){sign(c,0);advance(c,14);settle(c,1,'TKO')}
 if("""+str(n)+"""){
  license(c,1)
  for(let j=0;j<13;j++)for(let k=0;k<6;k++){train(c,k);advance(c,2)}
  for(let i=0;i<44&&!(held(c).length===3&&offers(c).some(t=>t.belts.length===4));i++){
   let index=offers(c).findIndex(d=>d.regional||d.belts.length>held(c).length)
   if(!offers(c).length){advance(c,7);continue}sign(c,index<0?offers(c).length-1:index);advance(c,200);settle(c,1,'TKO')
  }
 }
 console.log(JSON.stringify(c))
 """]))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 t=b.new_page(viewport={'width':1280,'height':720})
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto(os.getenv('URL','http://127.0.0.1:4182'))
 def hit(k):t.locator('[data-action="'+k+'"]').click(timeout=6000)
 def shot(k):
  t.wait_for_timeout(200)
  if os.getenv('CAPTURE'):t.screenshot(path='/tmp/v6-'+k+'.png')
  overflow=t.evaluate("""Array.from(document.querySelectorAll('.panes article')).map(el=>Math.round(el.getBoundingClientRect().bottom-document.querySelector('.toast').getBoundingClientRect().top))""")
  print(k,overflow)
  assert not any(v>1 for v in overflow),(k,overflow)
 def state():return json.loads(t.evaluate("localStorage['legacy.career']"))
 def start(n):
  t.evaluate('s=>{localStorage.setItem("legacy.career",JSON.stringify(s));localStorage.setItem("bl.options",JSON.stringify({difficulty:0}))}',season(n))
  t.reload();hit('gym')
 start(0);hit('tab2');shot('eligible');hit('license');shot('license');hit('lic1');shot('debut')
 assert state()['coach']==1 and state()['pro'] and state()['w']==0 and state()['am']['w']==2
 start(1);shot('unified');hit('tab3');shot('rank2');hit('newer');hit('older');hit('tab4');shot('ledger');hit('tab5');shot('log');hit('collection');shot('trophies');hit('tab2');hit('opnext');shot('unify');hit('sign');hit('signConfirm')
 assert len(state()['contract']['belts'])==4
 hit('skip');t.reload();hit('gym');hit('bout');hit('weighpass');hit('fast')
 t.evaluate("""window.auto=setInterval(()=>{let k=document.querySelector('.rise:not([hidden])')?'Enter':document.querySelector('.signal')?.textContent.includes('! ')?'q':'k';window.dispatchEvent(new KeyboardEvent('keydown',{key:k,code:k==='Enter'?'Enter':''}))},140)""")
 t.locator('section[data-phase="end"] .fast').wait_for(timeout=1200000)
 t.evaluate("clearInterval(window.auto)")
 t.wait_for_timeout(1500);shot('belt');hit('fast');shot('champ');print(t.locator('section').inner_text())
 assert not state()['contract']
 hit('gym');shot('reign');hit('tab5')
 t.locator('[data-field=move]').select_option('1')
 if state()['injury']>state()['day']:
  assert t.locator('[data-action=transfer]').is_disabled()
  print('Recovery before transfer',state()['day'],state()['injury'])
  hit('tab0');hit('desk-time');hit('dadvance91');hit('tab5')
  t.locator('[data-field=move]').select_option('1')
  assert state()['day']>=state()['injury']
 t.once('dialog',lambda x:x.accept())
 hit('transfer')
 assert state()['div']==1 and all(x['owner']!=0 for x in state()['world'][0]['belts'])
 assert not errors,errors
 print("License, title bout, career autosave and division transfer OK.")
 b.close()
