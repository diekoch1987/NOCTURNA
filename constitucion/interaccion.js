const $=id=>document.getElementById(id)
function agregar(padre,tipo,texto){
 const el=document.createElement(tipo)
 el.textContent=texto
 padre.append(el)
 return el
}

export function actualizarCuaderno({mision,contacto,entradas}){
 const panel=$('cuaderno'),contenido=panel.querySelector('div')
 panel.hidden=!mision&&!entradas.length
 panel.open=false
 panel.querySelector('summary').textContent=mision?'CUADERNO · '+mision.nombre:'CUADERNO · '+entradas.length+' testimonios'
 contenido.replaceChildren()
 if(mision){
  agregar(contenido,'small','MISIÓN SECUNDARIA · '+mision.origen.toUpperCase())
  agregar(contenido,'p',mision.descripcion)
  agregar(contenido,'strong',mision.objetivo)
  agregar(contenido,'p','Contactos del dispositivo · '+contacto.nombre)
 }
 for(const verificada of [false,true]){
  const grupo=entradas.filter(e=>e.verificada===verificada)
  if(!grupo.length)continue
  agregar(contenido,'small',verificada?'HECHOS VERIFICADOS':'TESTIMONIOS · POR COMPROBAR')
  for(const e of grupo)agregar(contenido,'p',e.fuente+' · '+e.texto)
 }
}

// El resultado ya está guardado cuando empieza la animación.
let espera
export function mostrarTirada(t,animar){
 clearTimeout(espera)
 const caja=$('prueba'),opciones=$('respuestas')
 caja.replaceChildren()
 caja.hidden=!t
 opciones.inert=false
 opciones.classList.remove('esperando')
 if(!t)return
 const dado=agregar(caja,'b',t.dado)
 const datos=agregar(caja,'div','')
 const mod=(t.modificador>=0?'+':'')+t.modificador
 agregar(datos,'strong',t.habilidad.toUpperCase()+' '+mod)
 agregar(datos,'small','D'+t.caras+'  /  DIFICULTAD '+t.dificultad)
 const resultado=agregar(datos,'em','')
 function revelar(){
  dado.textContent=t.dado
  resultado.textContent=t.dado+' '+mod+' = '+t.total+'  /  '+(t.exito?'ÉXITO':'FALLO')
  opciones.inert=false
  opciones.classList.remove('esperando')
 }
 if(!animar||matchMedia('(prefers-reduced-motion: reduce)').matches)return revelar()
 opciones.inert=true
 opciones.classList.add('esperando')
 dado.className='girando'
 let pasos=10
 function girar(){
  if(!pasos)return revelar()
  dado.textContent=1+pasos--%t.caras
  espera=setTimeout(girar,75)
 }
 girar()
}
