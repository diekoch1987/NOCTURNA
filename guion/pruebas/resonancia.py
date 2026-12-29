"""Prueba del recorrido de Roberto. Ejecutar en la raíz del juego."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
from pathlib import Path
import os, tempfile

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%d/'%server.server_port
with sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
    path=Path(os.getenv('CAPTURAS',tmp))
    path.mkdir(exist_ok=True)
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox'])
    ventana=browser.new_page(viewport={'width':950,'height':540},has_touch=True,service_workers='block',reduced_motion='reduce')
    ventana.set_default_timeout(45000)
    errors=[]
    ventana.on('pageerror',lambda e:(errors.append(str(e)),print(e,flush=True)))
    ventana.on('console',lambda c:print(c.text[:220],flush=True) if c.type=='error' else None)
    def shot(name):
        ventana.screenshot(path=path/(name+'.jpg'),quality=93)
        print(name,flush=True)
    def abrir():
        global page
        ventana.goto(url)
        page=ventana.frame(name='nocturna-horizontal')
        page.wait_for_selector('#load',state='detached')
    def mapa(x,z):
        page.evaluate("""([x,z])=>{
          const m=document.querySelector('#map'),b=m.getBoundingClientRect()
          m.dispatchEvent(new MouseEvent('click',{clientX:b.left+b.width*(.5+x*.0075),clientY:b.top+b.height*(.5+z*.0075)}))
        }""",[x,z])
    def boton(id):
        page.evaluate("id=>document.getElementById(id).click()",id)
    def esperar(txt):
        page.wait_for_function("s=>document.querySelector('#use').textContent.includes(s)",arg=txt)
    abrir()
    boton('plan')
    assert not page.is_visible('#mision')
    mapa(-34.5,14.25)
    page.wait_for_function("document.querySelector('#zone').textContent.includes('HIERBA')")
    assert page.is_hidden('#use')
    boton('plan')
    mapa(34.5,20)
    esperar('HABLAR')
    ventana.keyboard.press('e')
    page.evaluate("""()=>{
      for(let i=0;i<60&&!document.getElementById('charla').hidden;i++)document.querySelector('#respuestas button').click()
    }""")
    boton('plan')
    assert page.is_hidden('#mision button')
    mapa(-34.5,14.25)
    esperar('RESONANCIA')
    shot('farmacia')
    ventana.keyboard.press('e')
    page.wait_for_selector('#resonancia[open]')
    shot('ondas')
    ventana.keyboard.press('Escape')
    page.wait_for_selector('#resonancia',state='hidden')
    # Desde la llegada del plano, recorrer la vereda hasta TURNO a la derecha.
    ventana.keyboard.down('d')
    try:
        page.wait_for_function("parseFloat(document.querySelector('#time').textContent) >= 4.8", timeout=90000)
    finally:
        ventana.keyboard.up('d')
    assert page.inner_text('#zone') == 'HIERBA VERDE'
    assert page.is_visible('#use') and 'RESONANCIA' in page.inner_text('#use')
    shot('turno')
    page.tap('#use')
    page.wait_for_selector('#resonancia[open]')
    ventana.set_viewport_size({'width':844,'height':390})
    page.tap('.rs-audio')
    page.tap('.rs-fila:first-child button:last-child')
    shot('movil')
    for w,h in [(640,360),(844,390)]:
        ventana.set_viewport_size({'width':w,'height':h})
        assert page.evaluate("""()=>{const p=document.querySelector('#resonancia')
           return p.clientWidth>=p.scrollWidth-1&&p.clientHeight>=p.scrollHeight-1}"""),(w,h)
    for i in range(3):
        sel='#rs-'+str(i)
        page.focus(sel)
        ventana.keyboard.press('Home')
        for _ in range(11):
            if page.locator('.rs-fila').nth(i).evaluate("f=>f.classList.contains('lista')"):
                break
            ventana.keyboard.press('ArrowRight')
    page.wait_for_selector('.rs-ficha:visible')
    direccion=page.inner_text('#rs-direccion')
    assert direccion=='Lima 1348, 2.º B'
    shot('registro')
    page.tap('.rs-volver')
    assert direccion in page.inner_text('#mision')
    shot('plano')
    ventana.set_viewport_size({'width':960,'height':540})
    mapa(-15.5,-34.5)
    page.wait_for_function("document.querySelector('#zone').textContent=='LIMA 1348'")
    shot('edificio')
    abrir()
    boton('plan')
    assert direccion in page.inner_text('#mision')
    mapa(-34.5,14.25)
    esperar('VER ENVÍO')
    boton('use')
    assert page.is_visible('.rs-ficha')
    assert page.inner_text('#rs-direccion')==direccion
    assert not errors,errors
    browser.close()
    print('OK · misión, cancelación, controles, plano, viaje, recarga y consulta')
server.shutdown()
