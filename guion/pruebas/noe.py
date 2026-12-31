"""Prueba del recorrido de Noe. Ejecutar en la raíz del juego."""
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
    def entrar():
        boton('plan')
        mapa(-34.5,-15.5)
        esperar('NOE')
        ventana.keyboard.press('e')
        page.wait_for_selector('#charla[data-noe]')
        page.evaluate("()=>new Promise(done=>{let n=8;function frame(){if(n--)requestAnimationFrame(frame);else done()}frame()})")
    def elegir(*indices):
        page.evaluate("""indices=>{
          for(const i of indices){
           const botones=document.querySelectorAll('#respuestas button')
           if(!botones[i])throw Error('Índice '+i+' en '+document.querySelector('#charla').innerText)
           botones[i].click()
          }
        }""",list(indices))
    def tirar(valor):
        page.evaluate("""n=>{
          const rnd=Math.random
          try{
            Math.random=()=> (n-.5)/6
            document.querySelector('#respuestas button').click()
          }finally{Math.random=rnd}
        }""",valor)
        page.wait_for_selector('#prueba:visible')
        page.wait_for_selector('#respuestas:not([inert]) button')
    abrir()
    entrar()
    assert 'milagro' in page.inner_text('#linea')
    shot('saludo')
    if os.getenv('CAPTURAS'):
        fondo=page.add_style_tag(content='#charla{visibility:hidden}')
        shot('fondo')
        fondo.evaluate('el=>el.remove()')
    elegir(0,0,0,0,0,0,0,0,1,0,0,0,0,0)
    tirar(2)
    assert 'ÉXITO' in page.inner_text('#prueba')
    shot('intuicion')
    abrir()
    entrar()
    assert 'ÉXITO' in page.inner_text('#prueba')
    page.wait_for_selector('#respuestas:not([inert]) button')
    elegir(0,0,0,0,0,0)
    assert 'expediente' in page.inner_text('#linea')
    shot('testimonio')
    elegir(0,0,0,0)
    assert page.locator('#respuestas button').count()==5
    ventana.set_viewport_size({'width':844,'height':390})
    shot('preguntas')
    elegir(0,0,0,0,0,0,3,0,0,0)
    assert 'Teresa' in page.inner_text('#linea')
    shot('mision')
    elegir(0,0,0,0)
    page.wait_for_selector('#charla',state='hidden')
    boton('plan')
    page.tap('#cuaderno summary')
    assert 'Hablar con Teresa' in page.inner_text('#cuaderno')
    assert 'doce' in page.inner_text('#cuaderno')
    shot('cuaderno')
    ventana.set_viewport_size({'width':950,'height':540})
    abrir()
    entrar()
    assert '¿Cómo andás?' in page.inner_text('#linea')
    elegir(0,0)
    assert 'error administrativo' not in page.inner_text('#respuestas')
    ventana.keyboard.press('Escape')
    page.evaluate('localStorage.clear()')
    abrir()
    entrar()
    elegir(0,0,0,0,0,0,0,0,1,0,0,0,0,0)
    tirar(1)
    assert 'FALLO' in page.inner_text('#prueba')
    assert 'cara' not in page.inner_text('#respuestas')
    shot('fallo')
    elegir(1,0)
    page.wait_for_selector('#charla',state='hidden')
    boton('plan')
    assert page.is_hidden('#cuaderno')
    mapa(34.5,20)
    esperar('HABLAR · E')
    page.wait_for_function("""()=>{document.querySelector('#use').click();return !document.querySelector('#charla').hidden}""")
    assert page.locator('#charla').get_attribute('data-modo')=='acotacion'
    assert 'Vicky' in page.inner_text('#linea')
    assert page.inner_text('#charla #if-lugar')=='Plaza Constitución'
    elegir(0)
    assert page.inner_text('#voz')=='VICKY'
    assert not errors,errors
    print('OK · Noe, cuaderno, recarga, fallo y vuelta a Vicky')
    browser.close()
