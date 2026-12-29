import * as T from 'three'
import {prepararAcabado,acabadoNocturna} from './acabado-nocturna.js'
export const umbral={value:0}
export const intensidad={value:1},lluvia={value:.4}
let inked=new WeakSet()
export function ink(m,perfil='barrio'){
 if(Array.isArray(m)){for(const part of m)ink(part,perfil);return}
 const hero=perfil!=='barrio'
 const nocturna=perfil==='nocturna'
 if(!m?.isMeshStandardMaterial||inked.has(m))return
 inked.add(m)
 m.customProgramCacheKey=()=>nocturna?'tinta-nocturna-v3-materiales':'tinta-'+perfil
 m.onBeforeCompile=s=>{
 if(nocturna)prepararAcabado(s)
 s.uniforms.umbral=umbral;s.uniforms.uInk=intensidad;s.uniforms.uRain=lluvia
 s.vertexShader='varying vec3 vBarrio;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvBarrio=(modelMatrix*vec4(transformed,1.)).xyz;')
 s.fragmentShader='uniform float umbral,uInk,uRain; varying vec3 vBarrio;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 if(!isOrthographic && umbral>0. && vViewPosition.z<umbral && length(vViewPosition.xy)<1.12 && fract(dot(floor(gl_FragCoord.xy),vec2(.5,.25)))<.75)discard;
 vec3 albedo=diffuseColor.rgb;
 vec3 N=normalize(normal);
 vec3 illumination=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/max(albedo,vec3(.012));
 float lum=dot(illumination,vec3(.27,.56,.17));
 float facing=abs(dot(N,isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition)));
 float spec=dot(totalSpecular,vec3(.33));
 vec3 shaded;
 ${nocturna?acabadoNocturna:hero?`
 float sideKey=dot(N,normalize(vec3(-.48,.78,.51)));
 float impact=sideKey*.72+min(lum*.25,.48);
 float mid=smoothstep(-.02,.018,impact),lit=smoothstep(.51,.55,impact);
 vec3 ramp=mix(vec3(.34,.19,.46),vec3(.86,.64,.79),mid);
 ramp=mix(ramp,vec3(1.38,1.15,1.01),lit);
 vec3 tint=clamp(illumination/(lum+.08),.3,1.7);
 shaded=albedo*ramp*mix(vec3(1.),tint,.3)*clamp(.8+.25*lum,.8,1.38);
 shaded+=vec3(.26,.19,.24)*smoothstep(.21,.255,spec)*lit;
 float rim=(1.-smoothstep(.09,.45,facing))*smoothstep(-.65,.28,N.y);
 shaded+=mix(vec3(.48,.013,.034),vec3(.12,.23,.55),smoothstep(-.2,.2,N.x))*rim*${perfil==="patrulla"?".48":".94"};
 shaded*=mix(.18,1.,smoothstep(.025,.095,facing));
 ${perfil==='accesorio'?`
 // Mantener el brillo propio de los detalles luminosos de las texturas.
 shaded+=totalEmissiveRadiance*smoothstep(.12,.65,max(albedo.r,max(albedo.g,albedo.b)));
 `:''}
 `:`
 float band=.12+.22*smoothstep(.22,.28,lum)+.42*smoothstep(.59,.68,lum)+.76*smoothstep(1.08,1.22,lum);
 vec3 cool=mix(vec3(.68,.6,.99),vec3(1.05,.94,.93),smoothstep(.32,.62,lum));
 shaded=albedo*cool*illumination*mix(.96,band/max(lum,.08),.78);
 shaded+=totalSpecular*(.27+.48*smoothstep(.15,.18,spec)+.25*uRain);
 shaded*=mix(.62,1.,smoothstep(.02,.23,facing));
 shaded+=totalEmissiveRadiance*.86;
 `}
 outgoingLight=mix(outgoingLight,shaded,uInk);
 #include <opaque_fragment>`)
 }
}

// Accesorios rígidos de personajes. Las luces sin sombreado y las piezas
// transparentes conservan su material y no reciben una segunda silueta.
const borde=new T.MeshBasicMaterial({color:0x10081a,side:T.BackSide})
borde.onBeforeCompile=s=>{
 s.uniforms.uInk=intensidad
 s.vertexShader='uniform float uInk;\n'+s.vertexShader.replace('#include <project_vertex>',`
 #include <project_vertex>
 vec3 nAcc=normalMatrix*normal;
 vec2 trazo=nAcc.xy/max(length(nAcc.xy),.00001);
 gl_Position.xy+=trazo*vec2(projectionMatrix[0][0]/projectionMatrix[1][1],1.)*.0026*uInk*gl_Position.w;
 `)
 s.fragmentShader='uniform float uInk;\n'+s.fragmentShader.replace('#include <opaque_fragment>',
  'if(uInk<.01)discard;\n#include <opaque_fragment>')
}
export function entintarAccesorios(root){
 const piezas=[]
 root.traverse(o=>{
  if(!o.isMesh||o.isSkinnedMesh||o.userData.contorno||o.children.some(c=>c.userData.contorno)||!o.geometry.attributes.normal)return
  const mats=Array.isArray(o.material)?o.material:[o.material]
  if(mats.some(m=>!m.isMeshStandardMaterial||m.transparent||m.alphaTest||m.transmission))return
  ink(o.material,'accesorio')
  piezas.push(o)
 })
 for(const pieza of piezas){
  const linea=new T.Mesh(pieza.geometry,borde)
  linea.userData.contorno=true
  linea.layers.mask=pieza.layers.mask
  pieza.add(linea)
 }
}
