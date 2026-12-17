// Control compartido. El gesto debe llegar directamente a la API del navegador.
const host=document.createElement('nocturna-pantalla')
const root=host.attachShadow({mode:'open'})
root.innerHTML=`
<style>
:host{position:fixed;z-index:30;top:max(8px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:block}
button{display:grid;place-items:center;width:44px;height:44px;border:0;border-left:3px solid #fa254d;background:#100d1be6;color:#fff1dc;transform:skew(-6deg);cursor:pointer;touch-action:manipulation}
button:active,button:focus-visible{background:#ce103a;color:white}
svg{transform:skew(6deg)}
output{position:fixed;top:50px;left:50%;transform:translateX(-50%);width:max-content;max-width:80vw;background:#150d1bee;color:white;font:600 14px system-ui;padding:10px;text-align:center;pointer-events:none}
output:empty{display:none}
</style>
<button type="button"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" aria-hidden="true"><path/></svg></button>
<output role="status"></output>`
document.body.append(host)
const button=root.querySelector('button'),message=root.querySelector('output')
const page=window.frameElement?.id==='nocturna-horizontal'?parent.document:document
const active=()=>Boolean(page.fullscreenElement||page.webkitFullscreenElement)
let timer
function sync(){
 const on=active()
 button.title=on?'Salir de pantalla completa':'Pantalla completa'
 button.setAttribute('aria-label',button.title)
 button.setAttribute('aria-pressed',String(on))
 root.querySelector('path').setAttribute('d',on?
  'M3 9H9V3M15 3V9H21M21 15H15V21M9 21V15H3':
  'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15')
 message.textContent=''
}
function warn(){
 message.textContent='El navegador no permite la pantalla completa. Probá abrir el juego directamente en Chrome o desde la pantalla de inicio.'
 clearTimeout(timer)
 timer=setTimeout(()=>message.textContent='',4500)
}
button.onkeydown=e=>{if(e.key===' '||e.key==='Enter')e.stopPropagation()}
button.onclick=async()=>{
 const el=page.documentElement
 try{
  if(active())await (page.exitFullscreen||page.webkitExitFullscreen).call(page)
  else if(el.requestFullscreen)await el.requestFullscreen({navigationUI:'hide'})
  else if(el.webkitRequestFullscreen)el.webkitRequestFullscreen()
  else return warn()
  sync()
 }catch{warn()}
}
for(const name of ['fullscreenchange','webkitfullscreenchange'])page.addEventListener(name,sync)
for(const name of ['fullscreenerror','webkitfullscreenerror'])page.addEventListener(name,warn)
sync()
