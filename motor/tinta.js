export const umbral={value:0}
export const intensidad={value:1},lluvia={value:.4}
let inked=new WeakSet()
export function ink(m,perfil='barrio'){
 if(Array.isArray(m)){for(const part of m)ink(part,perfil);return}
 const hero=perfil!=='barrio'
 if(!m?.isMeshStandardMaterial||inked.has(m))return
 inked.add(m)
 m.customProgramCacheKey=()=>'tinta-'+perfil
 m.onBeforeCompile=s=>{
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
 ${hero?`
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
