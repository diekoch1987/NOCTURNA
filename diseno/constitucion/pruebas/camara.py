import threading,sys,base64,math
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox'])
 page=b.new_page(viewport={'width':800,'height':450},has_touch=True,service_workers='block')
 page.on('pageerror',lambda e:print('ERROR',e.stack,flush=True))
 page.on('console',lambda e:print(e.text[:850],flush=True) if e.type=='error' else None)
 code=open("constitucion/barrio.js").read().replace("requestAnimationFrame(frame)","").replace(" renderMapa(scene"," if(window.paint)renderMapa(scene")
 code+="""
 window.probar=(foto=false)=>{window.paint=foto;frame();return foto?renderer.domElement.toDataURL():[cam.type,cam.position.distanceTo(aim),yaw,pitch,aim.x,aim.z,cam.top,dx,dz,pizza.g.visible]}
 window.ir=jump
 """
 page.route("**/constitucion/barrio.js",lambda r:r.fulfill(content_type='text/javascript',body=code))
 page.goto('http://127.0.0.1:'+str(server.server_port)+'/',wait_until='commit')
 page.wait_for_function('typeof probar==="function"',timeout=100000)
 def state():
  vals=page.evaluate('probar()')
  print(vals,flush=True)
  return vals
 def shot(name):
  if "fotos" in sys.argv:
   data=page.evaluate('probar(true)')
   open(name+'.png','wb').write(base64.b64decode(data.split(',')[1]))
   print(name,flush=True)
 page.evaluate('ir(2)')
 initial=state()
 assert initial[9]
 page.mouse.move(360,234)
 page.mouse.down()
 page.mouse.move(380,260)
 page.mouse.up()
 assert state()[2]!=initial[2]
 page.mouse.wheel(0,-240);page.wait_for_timeout(100)
 assert state()[1]<initial[1]
 page.mouse.down(button='right');page.mouse.move(450,240);page.mouse.up(button='right')
 assert state()[4]!=initial[4]
 page.keyboard.press("f")
 assert abs(state()[1]-4.36)<.01
 page.keyboard.press("v")
 iso=state()
 assert iso[0]=='OrthographicCamera'
 device=page.context.new_cdp_session(page)
 def touch(typ,*pts):
  device.send('Input.dispatchTouchEvent',{'type':'touch'+typ,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(pts)]})
 touch('Start',(360,220),(440,220))
 touch('Move',(305,220),(495,220))
 touch('End')
 assert state()[6]<iso[6]
 touch('Start',(106,360),(440,220))
 touch('Move',(125,324),(480,235))
 v=state()
 touch('End')
 assert v[2]!=iso[2] and abs(v[7])+abs(v[8])>0
 page.locator('#focus').tap()
 assert state()[6]==iso[6]
 page.evaluate('ir(2)')
 assert state()[9]
 shot('camara-isometrica')
 page.locator('#third').tap()
 assert state()[0]=='PerspectiveCamera'
 shot('camara-tercera')
 page.locator('#use').tap()
 assert page.evaluate("probar();document.querySelector('#use').textContent.includes('SALIR')")
 page.keyboard.press("v")
 assert state()[0]=='OrthographicCamera'
 page.evaluate('ir(8);probar()')
 page.keyboard.press('e')
 assert state()[0]=='PerspectiveCamera'
 page.keyboard.press('Escape')
 page.evaluate('for(let i=0;i<12;i++){const start=performance.now();while(performance.now()-start<50){};probar()}')
 assert state()[0]=='OrthographicCamera'
 print("OK",flush=True)
 b.close()
server.shutdown()
