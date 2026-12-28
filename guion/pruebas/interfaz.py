"""Ejecutar desde la raíz del repositorio con Playwright y Chromium."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
from pathlib import Path
from tempfile import TemporaryDirectory
import os

class Silencioso(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(('127.0.0.1', 0), Silencioso)
Thread(target=server.serve_forever, daemon=True).start()
url = 'http://127.0.0.1:%d/' % server.server_port
with sync_playwright() as p, TemporaryDirectory() as temporal:
    out = Path(os.getenv('CAPTURAS', temporal))
    out.mkdir(exist_ok=True)
    browser = p.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox'])
    ventana = browser.new_page(viewport={'width':800,'height':450}, has_touch=True, service_workers='block',reduced_motion='reduce')
    ventana.set_default_timeout(65000)
    errores = []
    ventana.on('pageerror',lambda err: errores.append(str(err)))
    ventana.on('console',lambda c: print(c.text[:200],flush=True) if c.type=='error' else None)
    def abrir(ruta=''):
        global page
        ventana.goto(url+ruta)
        page=ventana.frame(name='nocturna-horizontal')
        page.wait_for_selector('#load',state='detached')
    def captura(nombre):
        ventana.screenshot(path=out/(nombre+'.jpg'))
    def estado():
        return page.evaluate("""()=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith('nocturna.memoria.2.')))||'[]')""")
    def pulsa(tecla):
        ventana.keyboard.press(tecla)
    def avanzar(ruta):
        # Se usan los botones reales también en las transiciones sin decisión.
        page.evaluate("""ruta=>{
          let i=0
          for(let k=0;k<60&&!document.querySelector('#charla').hidden;k++){
            const opciones=document.querySelectorAll('#respuestas button')
            if(opciones.length>1&&i===ruta.length)break
            opciones[opciones.length===1?0:ruta[i++]].click()
          }
          if(i!==ruta.length)throw Error('Recorrido incompleto')
        }""",ruta)
    ventana.add_init_script("""localStorage.setItem('nocturna.vicky.guion.1','{}')
        localStorage.setItem('nocturna.vicky.memoria.1','["inicio","tren"]')""")
    abrir()
    pulsa('e')
    assert page.locator('#charla').get_attribute('data-modo')=='acotacion'
    pulsa('Space')
    assert page.locator('#respuestas button').count()==4
    ventana.wait_for_timeout(2400)
    captura('vicky')
    pulsa('ArrowDown')
    pulsa('Enter')
    assert 'Depende de la pregunta' in page.inner_text('#linea')
    pulsa('Space')
    assert 'Es bastante sencilla' in page.inner_text('#linea')
    avanzar([1])
    page.wait_for_selector('#charla',state='hidden')
    abrir()
    page.tap('#use')
    assert 'dinero' in page.inner_text('#linea')
    page.tap('#respuestas button:first-child')
    assert page.inner_text('#voz')=='NOCTURNA'
    avanzar([1])
    abrir()
    page.tap('#use')
    avanzar([0,1,0])
    assert 'Roberto' in page.inner_text('#linea')
    ventana.set_viewport_size({'width':844,'height':390})
    captura('roberto')
    avanzar([1,0])
    assert page.locator('#respuestas small').count()==1
    avanzar([0])
    assert page.locator('#respuestas small').count()==3
    captura('presentacion')
    page.tap('#respuestas button:first-child')
    pulsa('Space')
    hist=estado()
    assert sum(e.get('cambio',0) for e in hist)==1
    assert len([e for e in hist if e['tipo']=='mision'])==1
    page.wait_for_selector('#charla',state='hidden')
    page.tap('#plan')
    assert 'Hierba Verde' in page.inner_text('#mision')
    captura('plano')
    page.tap('#guiones')
    assert 'Confianza · 1' in page.inner_text('#recuerdos')
    page.tap('#guion #prueba')
    avanzar([0,0,0,0,0,0,0])
    assert page.is_visible('#guion') and hist==estado()
    captura('editor')
    page.tap('#salva')
    assert 'Guardado' in page.inner_text('#guion output')
    abrir()
    page.tap('#use')
    assert 'Victoria' in page.inner_text('#linea')
    page.tap('#respuestas button:last-child')
    hist=estado()
    assert len([e for e in hist if e['tipo']=='pista'])==1
    assert next(e for e in reversed(hist) if e['tipo']=='respuesta')['texto']=='¿Qué tipo de música tocás?'

    abrir('?director=vicky')
    assert hist==estado()
    pulsa('Escape')
    assert hist==estado()
    assert page.evaluate("localStorage.getItem('nocturna.vicky.memoria.1')")=='["inicio","tren"]'
    assert not errores, errores
    print('OK · teclado, táctil, recargas, plano, editor, director y memoria anterior')
    browser.close()
server.shutdown()
