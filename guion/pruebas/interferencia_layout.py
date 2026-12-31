"""Prueba visual de INTERFERENCIA, sin WebGL ni cambios de partida.
Ejecutar desde la raíz: python guion/pruebas/interferencia_layout.py
Requiere Playwright y un Chromium instalado.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
SIZES = [(640,360),(800,360),(840,360),(1024,768),(1920,1080),(390,844),(500,400),(640,280)]
RECTS = """() => {
 const result={}
 for (const [name,selector] of Object.entries({
  stage:'.if-stage', portrait:'.if-retrato', speech:'#texto', bubble:'.if-globo', choices:'#respuestas', next:'#respuestas button'
 })) {
  const e=document.querySelector(selector), r=e.getBoundingClientRect()
  result[name]={x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}
 }
 return result
}"""
def within(r,w,h):
    return r["x"] >= -1 and r["y"] >= -1 and r["right"] <= w+1 and r["bottom"] <= h+1

def overlap(a,b):
    return a["x"] < b["right"]-1 and b["x"] < a["right"]-1 and a["y"] < b["bottom"]-1 and b["y"] < a["bottom"]-1

server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start()
try:
    with sync_playwright() as p:
        browser=p.chromium.launch()
        page=browser.new_page(reduced_motion="reduce")
        base=None
        for w,h in SIZES:
            page.set_viewport_size({"width":w,"height":h})
            page.goto(f"http://127.0.0.1:{server.server_port}/ui/prueba-visual.html")
            page.locator("#respuestas button").first.wait_for()
            page.evaluate("document.fonts.ready")
            a=page.evaluate(RECTS)
            assert abs(a["stage"]["w"]-w)<1 and abs(a["stage"]["h"]-h)<1, ("viewport recortado",w,h,a)
            assert within(a["speech"],w,h) and within(a["choices"],w,h), ("panel fuera de pantalla",w,h,a)
            assert not overlap(a["speech"],a["choices"]), ("diálogo y opciones solapados",w,h,a)
            if (w,h)==(640,360):
                base=a
            elif h==360:
                assert abs(a["portrait"]["w"]-base["portrait"]["w"])<1, ("el retrato creció con el ancho",w,h)
                assert a["speech"]["w"]>base["speech"]["w"] and a["choices"]["w"]>base["choices"]["w"], ("ancho sin aprovechar",w,h)
                assert a["choices"]["x"]-a["speech"]["right"] > base["choices"]["x"]-base["speech"]["right"], ("sin aire adicional",w,h)
            page.locator("#pv-noe").click()
            b=page.evaluate(RECTS)
            assert abs(b["portrait"]["w"]-a["portrait"]["w"])<1, ("bustos desiguales",w,h)
            assert not overlap(b["speech"],b["choices"]), ("Noe: solapamiento",w,h)
            page.locator("#pv-nocturna").click()
            c=page.evaluate(RECTS)
            assert abs(c["portrait"]["w"]-a["portrait"]["w"])<1, ("Nocturna: escala distinta",w,h)
            assert c["next"]["x"]>=c["bubble"]["x"] and c["next"]["right"]<=c["bubble"]["right"]+1, ("Continuar desanclado",w,h,c)
            page.locator("#pv-pensamiento").click()
            d=page.evaluate(RECTS)
            assert d["portrait"]["x"]>w*.4 and within(d["portrait"],w,h), ("pensamiento: posición",w,h,d)
            assert d["next"]["x"]>=d["bubble"]["x"] and d["next"]["right"]<=d["bubble"]["right"]+1, ("Continuar interno desanclado",w,h,d)
            page.locator("#pv-secuencia").click()
            for modo, fragmento in [('habla','su mujer, Ana'),('acotacion','acomoda la guitarra'),('habla','Ana falleció')]:
                assert page.locator('#charla').get_attribute('data-modo') == modo
                assert fragmento in page.inner_text('#linea')
                assert page.locator('#linea').evaluate("(el)=>el.scrollWidth<=el.clientWidth && el.scrollHeight<=el.clientHeight"), (w,h,modo)
                page.locator('#respuestas button').first.click()
            print(f"OK {w} × {h}: viewport completo, retratos uniformes, paneles separados y Continuar anclado")
        # Prueba de animaciones reales en horizontal, además de las
        # comprobaciones geométricas anteriores con movimiento reducido.
        page.emulate_media(reduced_motion="no-preference")
        page.set_viewport_size({"width":800,"height":360})
        page.goto(f"http://127.0.0.1:{server.server_port}/ui/prueba-visual.html")
        page.locator("#respuestas button").first.wait_for()
        estado = page.evaluate('''() => {
          document.querySelector('#pv-noe').click();
          const activo=document.querySelector('.if-retrato:not(.if-retrato-saliente)');
          const salida=document.querySelector('.if-retrato-saliente');
          return [activo.dataset.persona,salida?.dataset.persona,
            getComputedStyle(activo).animationName,salida&&getComputedStyle(salida).animationName];
        }''')
        assert estado == ['noe','vicky','if-retrato','if-retrato-salida'], estado
        page.locator(".if-retrato-saliente").wait_for(state="detached")
        estado = page.evaluate('''() => {
          document.querySelector('#pv-expresion').click();
          const activo=document.querySelector('.if-retrato:not(.if-retrato-saliente)');
          const salida=document.querySelector('.if-retrato-saliente');
          return [getComputedStyle(activo).animationName,salida&&getComputedStyle(salida).animationName];
        }''')
        assert estado == ['if-expresion','if-expresion-salida'], estado
        page.locator(".if-retrato-saliente").wait_for(state="detached")
        page.locator("#pv-pensamiento").click()
        page.locator(".if-retrato-saliente").wait_for(state="detached")
        estado = page.evaluate('''() => {
          document.querySelector('#pv-acotacion').click();
          const activo=document.querySelector('.if-retrato:not(.if-retrato-saliente)');
          const salida=document.querySelector('.if-retrato-saliente');
          return [activo.hidden,salida?.dataset.modo,salida&&getComputedStyle(salida).animationName];
        }''')
        assert estado == [True,'pensamiento','if-pensamiento-salida'], estado
        page.locator(".if-retrato-saliente").wait_for(state="detached")
        page.locator("#pv-vicky").click()
        estado = page.evaluate('''() => {
          document.querySelector('#pv-cerrar').click();
          const charla=document.querySelector('#charla');
          return [charla.hidden,charla.inert,charla.hasAttribute('data-cerrando'),
                  getComputedStyle(document.querySelector('#texto')).animationName]
        }''')
        assert estado == [False,True,True,'if-panel-salida'], estado
        page.locator("#charla").wait_for(state="hidden")
        page.locator("#pv-noe").click()
        page.locator("#charla").wait_for(state="visible")
        assert page.locator(".if-retrato-saliente").count() == 0
        page.emulate_media(reduced_motion="reduce")
        page.locator("#pv-cerrar").click()
        assert page.locator("#charla").is_hidden()
        print("OK transiciones: cruce, expresión, salida de pensamiento, cierre y reapertura")
        browser.close()
finally:
    server.shutdown()
