// The room is modelled in world units. Y is up, +Z points toward the player.
// Convex meshes are drawn back to front, using a fixed three-quarter camera.
function hotelScene(canvas,W,H,t){
 const g=canvas.getContext('2d'),portrait=W/H<=1.2,D=H*2.55
 const a=(portrait?21:30)*Math.PI/180,s=Math.sin(a),c=Math.cos(a)
 const Z=v=>H*(v-.5)/(c+(v-.5)*s/2.55)
 const X=(u,z)=>(u-.5)*W*(1-z*s/D)
 const project=([x,y,z])=>{
  const k=D/(D-y*c-z*s)
  return [W/2+x*k,H/2+(z*c-y*s)*k]
 }
 const ink='#14111f',gold='#dfa568',glow='#7df9ed'
 const pulse=.5+.5*Math.sin(t*.0027)
 g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
 g.lineJoin='round';g.lineCap='round'
 function path(points,fill,edge,width=1,closed=true){
  g.beginPath()
  for(let i=0;i<points.length;i++){
   const p=project(points[i])
   if(i)g.lineTo(...p);else g.moveTo(...p)
  }
  if(closed)g.closePath()
  if(fill){g.fillStyle=fill;g.fill()}
  if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke()}
 }
 const line=(p,color,w)=>path(p,null,color,w,false)
 const flat=(p,h)=>p.map(([x,z])=>[x,h,z])
 const ring=(x,z,r,n=24,rz=r)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*2*Math.PI/n),z+rz*Math.sin(i*2*Math.PI/n)])
 const rect=(x,z,w,d)=>[[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]]
 const oct=(x,z,w,d,k)=>[[x-w+k,z-d],[x+w-k,z-d],[x+w,z-d+k],[x+w,z+d-k],[x+w-k,z+d],[x-w+k,z+d],[x-w,z+d-k],[x-w,z-d+k]]
 // Frusta, including bevels and turned surfaces. Backface culling and
 // quantized diffuse light give each facet a hard illustrated shadow.
 function shell(bottom,top,h,b,paint,edge=ink,cap=paint[3]){
  for(let i=0;i<bottom.length;i++){
   const j=(i+1)%bottom.length,[x,z]=bottom[i],[u,v]=bottom[j]
   const nx=v-z,nz=x-u,ny=((x-top[i][0])*nx+(z-top[i][1])*nz)/(b-h)
   if(-x*nx+(D*s-z)*nz+(D*c-h)*ny<=0)continue
   const l=(-.7*nx+.45*nz+.6*ny)/Math.hypot(nx,ny,nz)
   const color=paint[l<-.3?0:l<.12?1:l<.62?2:3]
   path([[x,h,z],[u,h,v],[top[j][0],b,top[j][1]],[top[i][0],b,top[i][1]]],color,color,.65)
  }

  if(cap)path(flat(top,b),cap,edge,1)
 }
 const brass=['#673434','#995138','#e09655','#ffe5a4'],wood=['#2c1829','#482237','#72303e','#a44743'],steel=['#102034','#26384b','#435771','#8ba5af']
 const rad=Math.min(W,H),r=Math.min(.071*W,.093*H)
 const rear=Z(portrait?.158:.135),front=Z(portrait?.82:.946),mid=(rear+front)/2,depth=(front-rear)/2
 const width=W*(portrait?.526:.471),cut=Math.min(width*.32,depth*.32)
 const board=(m=0)=>oct(0,mid,width-m,depth-m,cut-m*.45)
 // Porcelain tiles and the ribbed oxblood banquette behind the table.
 const floor=-.27*H
 path(flat(rect(0,0,W*1.4,H*1.5),floor),'#17192b')
 const unit=rad*.22
 for(let i=-Math.ceil(W/unit);i<=W/unit;i++)for(let j=-6;j<4;j++){
  const x=i*unit,z=j*unit
  if(Math.abs(x)<W*.34&&j>-4&&j<1)continue
  path(flat(oct(x,z,unit*.49,unit*.49,unit*.085),floor),(i+j)%2?'#323047':'#26263c','#131426',1)
  path(flat(ring(x+unit*.5,z+unit*.5,unit*.075,4),floor),'#9a6960')
 }
 for(let i=-1;i<=1;i+=2){
  const base=oct(width*i*.69,front*.75,r*.47,r*.46,r*.1)
  shell(base,base,floor,-.035*H,wood)
 }
 const seat=oct(0,rear-.15*H,.385*W,.16*H,.045*rad)
 shell(seat,seat,-.19*H,-.076*H,wood,ink,'#5b2236')
 for(let i=-5;i<=5;i++){
  const pad=oct(i*.067*W,rear-.15*H,.0328*W,.15*H,.016*rad)
  shell(pad,pad,-.075*H,-.052*H,wood,ink,i%3?'#883349':'#742e45')
  line(flat(pad.slice(2,4),-.051*H),'#d76b60',1.6)
 }
 // The eight sided cabinet, illuminated seam, lacquer and leather playing field.
 const q=rad*.012
 shell(board(q),board(q),-q*9,-q*4,steel)
 shell(board(q*.7),board(q*.7),-q*4,-q*3.55,Array(4).fill('#40b9bc'))
 shell(board(0),board(0),-q*3.55,-q*.8,wood)
 shell(board(0),board(q*.8),-q*.8,0,brass,ink,'#62283a')
 path(flat(board(q*1.45),0),'#412039','#ac5950',1.5)
 path(flat(board(q*2.5),0),'#182037',gold,1.6)
 const felt=g.createLinearGradient(W*.18,H*.18,W*.78,H*.88)
 felt.addColorStop(0,'#306769');felt.addColorStop(.47,'#204957');felt.addColorStop(1,'#11283c')
 path(flat(board(q*3.1),0),felt,'#0e1422',2)
 for(const k of [4.15,4.5])path(flat(board(q*k),.01),null,'#bd9664',.85)
 // Paired light guides recessed into the rails.
 for(const sign of [-1,1]){
  for(let j=0;j<6;j++){
   const z=mid+depth*(.21+j*.057)
   const x=sign*(width-q*1.94)
   g.shadowColor=glow;g.shadowBlur=6
   line([[x,0,z],[x,0,z+depth*.035]],j===Math.floor(pulse*5.99)?'#fff':glow,q*.3)
   g.shadowBlur=0
  }
  const z=front-1.97*q
  line([[sign*width*.24,0,z],[sign*width*.69,0,z]],'#f07964',q*.18)
 }
 const band=board(q*4.34)
 for(const [x,z] of band)path(flat(ring(x,z,q*.7,4),0),gold,ink)
 // Inlaid hotel monogram, sun rays and worn stitches.
 const cx=X(portrait?.5:.445,0),cz=Z(portrait?.438:.47),R=.152*rad
 for(const f of [.66,.73,1])path(flat(ring(cx,cz,R*f,64),0),null,'#d7b27850',1)
 for(let i=0;i<48;i++){
  const d=i*Math.PI/24
  line(flat([.79,i%3?.89:1.12].map(k=>[cx+R*k*Math.cos(d),cz+R*k*Math.sin(d)]),0),'#deb47c55',1.2)
 }
 const mark=(x,z,size,color)=>line(flat([[-1,1],[-1,-1],[0,.3],[1,-1],[1,1]].map(([u,v])=>[x+u*size,z+v*size]),0),color,size*.21)
 mark(cx,cz,R*.38,'#dcb88566')
 let seed=214
 function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
 for(let i=0;i<105;i++){
  const x=(rnd()-.5)*width*1.55,z=mid+(rnd()-.5)*depth*1.73
  line(flat([[x,z],[x+q*rnd()*1.8,z-q*.16]],0),rnd()>.5?'#e7bb9126':'#00131f33',.7)
 }
 // Hard-edged light spilling through angled hotel blinds.
 g.save();path(flat(board(q*3.15),0));g.clip()
 for(let i=0;i<4;i++){
  const x=-width*1.5+i*rad*.16+rad*pulse*.035
  path(flat([[x,rear],[x+rad*.11,rear],[x+H*.59,front],[x+H*.48,front]],0),'#ffc88512')
 }
 const spill=g.createRadialGradient(.93*W,.34*H,0,.93*W,.34*H,.46*rad)
 spill.addColorStop(0,'#25cfd343');spill.addColorStop(1,'#128abe00')
 g.fillStyle=spill;g.fillRect(0,0,W,H)
 g.restore()
 function lathe(x,z,size){
  return (a,b,h,k,p,cap=p[3],n=24)=>shell(ring(x,z,a*size,n),ring(x,z,b*size,n),h*size,k*size,p,'#180e2159',cap)
 }
 function shadow(x,z,r,h){
  const disk=ring(x,z,r),projected=disk.map(([u,v])=>[u+h*.58,v+h*.28])
  for(let i=0;i<3;i++)path(flat(ring(x+h*.27,z+h*.14,r*(1+i*.08)+h*.27,24,r*(1+i*.09)),0),'#080b1c28')
  path(flat(projected,0),'#01071642')
  path(flat(disk,0),'#07081694')
 }
 function mate(x,z,r){
  const turn=lathe(x,z,r),red=['#361827','#69253a','#ae3640','#e96549']
  shadow(x,z,r,1.65*r)
  turn(1.13,1.13,0,.09,wood,'#301829',8)
  turn(1.02,1.02,.09,.115,brass,'#743038',8)
  turn(.56,.64,.12,.26,brass)
  turn(.61,.9,.26,.76,red)
  turn(.9,.72,.76,1.28,red)
  turn(.73,.73,1.28,1.42,brass)
  turn(.63,.63,1.42,1.44,steel,'#494627')
  for(let i=0;i<60;i++){
   const a=rnd()*6.28,d=Math.sqrt(rnd())*r*.55,u=x+d*Math.cos(a),v=z+d*Math.sin(a)
   line(flat([[u,v],[u+r*.065,v-r*.07]],r*1.45),['#c8aa59','#879044','#2d3022'][i%3],r*.038)
  }
  for(let i=0;i<2;i++){
   const phase=(t/2100+i*.5)%1
   const steam=Array.from({length:10},(_,j)=>[x+r*(i*.29+.1*Math.sin(j*.68+t*.003)),r*(1.5+phase*2+j*.093),z-j*r*.052])
   g.globalAlpha=.32*Math.sin(phase*Math.PI)
   line(steam,'#ffedca',r*.042)
   g.globalAlpha=1
  }
  const straw=[[x-.16*r,1.45*r,z],[x-.48*r,2.76*r,z-.47*r],[x-.78*r,3*r,z-.5*r]]
  line(straw,ink,r*.143);line(straw,'#e7bf87',r*.094);line(straw,'#fff7ce',r*.035)
 }
 function bell(x,z,r){
  const turn=lathe(x,z,r)
  shadow(x,z,r,1.3*r)
  turn(1.13,1.13,0,.21,steel,'#182334')
  turn(1.1,1.1,.21,.27,Array(4).fill(glow),'#122131')
  turn(1,.92,.27,.4,brass)
  turn(.92,.84,.4,.75,brass)
  turn(.84,.62,.75,1.02,brass)
  turn(.62,.32,1.02,1.14,brass)
  turn(.105,.105,1.14,1.35,steel)
  turn(.28,.28,1.35,1.48,brass,'#cf8348')
  path(flat(ring(x,z,.19*r,16),r*1.49),'#ffedb9')
  line(flat(ring(x,z,.84*r,24).slice(8,12),.75*r),'#fff7dd',.06*r)
  g.shadowColor=glow;g.shadowBlur=4+8*pulse
  path(flat(ring(x,z+.99*r,.105*r,12),.32*r),glow)
  g.shadowBlur=0
 }
 function key(x,z,r){
  const p=(u,v)=>[x+(u+.32*v)*r,.06*r,z+(v-.32*u)*r]
  const tag=oct(0,.46,.47,.85,.2).map(([u,v])=>p(u,v))
  path(tag.map(([u,y,v])=>[u+r*.085,0,v+r*.1]),'#08091999')
  const tooth=[p(0,-.65),p(-.85,-1.66),p(-1.1,-1.44),p(-1,-1.35)]
  line(tooth,ink,.19*r);line(tooth,gold,.125*r)
  path(tag,'#b92e40','#f4b777',r*.04)
  path(flat(ring(x-.14*r,z-.51*r,r*.27,16),.1*r),null,gold,.083*r)
  line([p(-.32,.18),p(-.08,.18),p(-.08,.78),p(-.32,.78),p(-.32,.18)],'#ffe0a5',r*.055)
  line([p(.06,.18),p(.32,.18),p(.11,.78)],'#ffe0a5',r*.055)
 }
 if(!portrait){
  mate(X(.136,Z(.475)),Z(.475),r*.91)
  key(X(.145,Z(.71)),Z(.71),r*.74)
  bell(X(.826,Z(.335)),Z(.335),r*.83)
 }else{
  mate(X(.15,Z(.31)),Z(.31),r*.83)
  bell(X(.85,Z(.295)),Z(.295),r*.78)
  key(X(.115,Z(.68)),Z(.68),r*.65)
 }
}

// The DOM uses the same pinhole projection as the mesh renderer. Each original
// card button is its own hit target, including its perspective and hover lift.
function mountHotel(){
 const canvas=document.getElementById('hotel3d'),main=canvas.parentElement
 const space=document.getElementById('space'),plane=document.getElementById('plane')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let W,H,last=-Infinity,frame,interval=80
 function fit(){
  W=main.clientWidth;H=main.clientHeight
  if(!W||!H)return
  const portrait=W/H<=1.2,angle=portrait?21:30
  const s=Math.sin(angle*Math.PI/180),c=Math.cos(angle*Math.PI/180)
  const scale=Math.min(devicePixelRatio||1,2,Math.sqrt(2050000/(W*H)))
  canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale)
  space.style.perspective=2.55*H+'px'
  plane.style.transform='rotateX('+angle+'deg)'
  function row(id,y,height,limit){
   const el=document.getElementById(id)
   const z=H*(y-.5)/(c+(y-.5)*s/2.55),k=1-z*s/(2.55*H)
   const h=Math.min(limit*W*k,height*H*k*k/c)
   el.style.left=(W*(.5-(portrait?0:.055)*k))+'px'
   el.style.top=(H*.5+z-h*.5)+'px'
   el.style.height=h+'px'
   el.style.width=(id==='played'?Math.min(W*k*(portrait?.87:.51),H*1.02):W*k*.75)+'px'
  }
  row('opponent',portrait?.265:.244,portrait?.113:.145,portrait?.235:.21)
  row('played',portrait?.429:.447,portrait?.123:.171,portrait?.218:.137)
  row('player',portrait?.68:.785,portrait?.167:.20,portrait?.279:.29)
  paint(performance.now())
 }
 function paint(now){
  if(!W||!H)return
  const start=performance.now()
  hotelScene(canvas,W,H,motion.matches?0:now)
  last=now
  interval=Math.min(350,Math.max(80,(performance.now()-start)*6))
 }
 function tick(now){
  if(!document.hidden&&document.getElementById('duel').hidden&&now-last>=interval)paint(now)
  if(!motion.matches)frame=requestAnimationFrame(tick)
 }
 function restart(){
  cancelAnimationFrame(frame)
  fit()
  if(!motion.matches)frame=requestAnimationFrame(tick)
 }
 new ResizeObserver(fit).observe(main)
 window.addEventListener('resize',fit)
 document.addEventListener('fullscreenchange',fit)
 document.addEventListener('webkitfullscreenchange',fit)
 motion.addEventListener('change',restart)
 restart()
}
mountHotel()
