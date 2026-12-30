import threading,sys,os,json,time,pathlib,base64
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=server.serve_forever,daemon=True).start()
folder=pathlib.Path(__file__).parent
out=folder/sys.argv[1];out.mkdir(exist_ok=True)
views={'pizza':2,'plaza':8,'cole':13,'silencio':6,'kiosco':10,'policia':15,'marta':1,'club':17,'azotea':16,'belmont':12,'farmacia':5,'bar':11,'estacion':9,'cancha':3,'galeria':4,'vr':7,'tv':14,'salon':[2,12.5,-15.5,0,-1.57,.22,2],'recepcion':[1,9.54,-32.25,0,-1.57,.23,1],'barrio':[2,1,2,0,-.4,.8],'ruta':[1,2,-29,0,3.08,.23],'brasil':[9,25,37.5,0,3.95,.16]}
if (folder/'vistas.json').exists():views.update(json.loads((folder/'vistas.json').read_text()))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox','--enable-precise-memory-info'])
 page=b.new_page(viewport={'width':640,'height':360},service_workers='block')
 page.on('pageerror',lambda e:print('ERROR',e.stack,flush=True))
 page.on('console',lambda e:print(e.text[:850],flush=True) if e.type=='error' else None)
 code=open('constitucion/barrio.js').read().replace('requestAnimationFrame(frame)','').replace('\nframe()','\n')+(folder/'recorrido.js').read_text()
 page.route('**/constitucion/barrio.js',lambda r:r.fulfill(content_type='text/javascript',body=code))
 page.goto('http://127.0.0.1:'+str(server.server_port)+'/'+os.getenv('RUTA',''),wait_until='load')
 juego=page.frame(name='nocturna-horizontal')
 juego.wait_for_function("!!window.controlQA || document.getElementById('load')?.textContent.includes('No se')",timeout=120000)
 data=juego.evaluate("({gpu:controlQA.gpu,sitios:controlQA.sitios,ms:controlQA.llegada})")
 print(data['gpu'],data['ms'],flush=True)
 for name in sys.argv[2:] or views:
  t=time.time()
  url=juego.evaluate('id=>controlQA.recorrer(id)',views[name])
  (out/(name+'.jpg')).write_bytes(base64.b64decode(url.split(',')[1]))
  data[name]=juego.evaluate('n=>controlQA.medir(n)',8 if name in ['plaza','pizza'] else 0)
  print(name,round(time.time()-t,1),data[name]['draw'],data[name]['tri'],data[name]['tiempos'],flush=True)
  (out/'datos.json').write_text(json.dumps(data,ensure_ascii=False,indent=1))
 if (folder/'pruebas.js').exists() and 'avanzarGaray' in code.split('const gl=renderer')[0]:
  result=juego.evaluate((folder/'pruebas.js').read_text());print(result,flush=True)
  (out/'pruebas.json').write_text(json.dumps(result,ensure_ascii=False,indent=1))
  assert not result['fallos'],result['fallos']
 b.close()
server.shutdown()
