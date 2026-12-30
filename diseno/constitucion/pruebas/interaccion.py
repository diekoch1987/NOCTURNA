import threading,sys,os
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=server.serve_forever, daemon=True).start()
url='http://127.0.0.1:'+str(server.server_port)+'/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox'])
 for mode in sys.argv[1:] or ['battle','street']:
  print(mode,flush=True)
  page=b.new_page(viewport={'width':640,'height':360},device_scale_factor=1, reduced_motion='reduce')
  page.set_default_timeout(50000)
  page.on("pageerror", lambda e: print('ERR',e.stack,flush=True))
  page.on("console", lambda c: print(c.type,c.text[:900],flush=True) if c.type in ['warning','error'] else None)
  page.on("response", lambda r: print('HTTP',r.status,r.url,flush=True) if r.status>399 else None)
  def check(expr):
   f.wait_for_function(expr,timeout=120000)
   print('OK',expr,flush=True)
  def click(id): f.evaluate(f'document.getElementById("{id}").click()')
  try:
   if mode=='battle':
    page.goto(url+'combate/')
    f=page.frames[-1]
    f.wait_for_function("!!document.querySelector('[data-modo=lite]')?.onclick")
    f.evaluate("document.querySelector('[data-modo=lite]').click()")
    check("!document.querySelector('#loading')")
    f.evaluate("document.getElementById('entry').value='PLAYER_ADVANTAGE'")
    click('start')
    check("!document.querySelector('#commands').hidden")
    page.screenshot(path=os.path.join(os.path.dirname(__file__),"..","despues","combate.jpg"))
    click("attackMenu")
    check("!document.querySelector('#attackDeck').hidden")
    click('returnMenu')
    click('pause')
    check("!document.querySelector('#paused').hidden")
   else:
    page.goto(url+'prototipo/?calidad=lite#test')
    page.wait_for_url(url+'?calidad=lite#test')
    f=page.wait_for_selector('#nocturna-horizontal').content_frame()
    check("document.querySelector('#plan') && !document.querySelector('#load')")
    click('use')
    check("!document.querySelector('#charla').hidden")
    page.keyboard.press('Escape')
    check("document.querySelector('#charla').hidden")
    for x,z in [(15.5,-15.5),(15.5,-34.5),(53.5,-15.5)]:
     click('plan')
     f.evaluate(f"""()=>{{let m=document.getElementById('map'),r=m.getBoundingClientRect();m.dispatchEvent(new MouseEvent('click',{{clientX:r.left+r.width*(.5+({x}+34.5)*6.6/1380),clientY:r.top+r.height*(.5+{z}*6.6/900)}}))}}""")
     check("document.getElementById('use').textContent.includes('ENTRAR')")
     click('use')
     check("document.getElementById('use').textContent.includes('SALIR')")
     click('use')
     check("document.getElementById('use').textContent.includes('ENTRAR')")
    print(page.evaluate("navigator.serviceWorker.controller?.state"),flush=True)
  except Exception: raise
  page.close()
 b.close()
server.shutdown()
