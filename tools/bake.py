from playwright.sync_api import sync_playwright
import base64
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=__import__('os').getenv('CHROME'),args=['--no-sandbox'])
 t=b.new_page()
 t.add_script_tag(path='tools/art.js')
 for key in ['env','people','icon']:
  open('public/'+key+'.png','wb').write(base64.b64decode(t.evaluate('window.'+key+'()').split(',')[1]))
