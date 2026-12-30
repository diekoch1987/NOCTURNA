// El atributo _ROSTRO del GLB v3 delimita la cara y la transición al cuello.
// Sin la máscara, la contribución facial es cero.
export function prepararAcabado(s){
 const varying=`
 varying vec3 vReposo;
 varying vec3 vLuzCara;
 varying vec2 vZonaCara;
 `
 s.vertexShader='attribute vec4 _rostro;\n'+varying+s.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 vReposo=position;
 vZonaCara=_rostro.rg;
 mat3 ejeCara=normalMatrix;
 #ifdef USE_SKINNING
   ejeCara=ejeCara*mat3(skinMatrix);
 #endif
 vec3 solCara=normalize(vec3(-.48,.78,.51));
 vLuzCara=vec3(dot(normalize(ejeCara[0]),solCara),dot(normalize(ejeCara[1]),solCara),dot(normalize(ejeCara[2]),solCara));
 `)
 s.fragmentShader=varying+s.fragmentShader
}
export const acabadoNocturna=/* glsl */`
 vec3 baseN=sampledDiffuseColor.rgb;
 float xN=abs(vReposo.x), yN=vReposo.y;
 float brazo=smoothstep(.078,.104,xN)*smoothstep(.723,.75,yN);
 float mano=brazo*smoothstep(.336,.343,xN);
 float calzado=1.-smoothstep(.062,.077,yN);
 float cabeza=smoothstep(.816,.842,yN);
 float torso=(1.-brazo)*(1.-cabeza)*smoothstep(.616,.631,yN);
 float cinturon=smoothstep(.58,.596,yN)*(1.-smoothstep(.62,.633,yN));
 float claro=smoothstep(.14,.31,baseN.r);
 float calido=smoothstep(.035,.135,baseN.r-baseN.b);
 float cutis=calido*claro;
 float guante=mano*(1.-cutis);
 float pelo=cabeza*(1.-cutis);
 float chaleco=torso*smoothstep(.019,.059,baseN.r-baseN.g)*(1.-cutis);
 float implante=smoothstep(.221,.236,vReposo.x)*brazo*(1.-mano);
 float piel=clamp((1.-implante)*(brazo*(1.-guante)+cutis*(torso+cabeza)),0.,1.);
 // Hebilla, broches, cierres y la pieza bajo la cruz del antebrazo.
 float herrajes=clamp(torso+cinturon+guante,0.,1.)*smoothstep(.10,.30,baseN.g)*(1.-calido);
 float metal=max(herrajes,implante);
 float mate=clamp(1.-piel-pelo-chaleco-guante-metal-calzado,0.,1.);

 // Tres tonos con penumbra más amplia en la cara y las superficies mates.
 float luz=min(lum,1.6);
 float clave=dot(N,normalize(vec3(-.48,.78,.51)))*.72+luz*.225;
 float ancho=.052+.124*piel+.043*mate;
 float medio=smoothstep(-.075-ancho,-.075+ancho,clave);
 float alto=smoothstep(.535-ancho,.535+ancho,clave);
 vec3 sombra=mix(vec3(.28,.20,.39),vec3(.52,.29,.33),piel);
 vec3 rampa=mix(sombra,vec3(.75,.60,.72),medio);
 rampa=mix(rampa,vec3(1.16,1.01,1.02),alto);
 vec3 entorno=clamp(illumination/(lum+.08),.38,1.55);
 shaded=albedo*rampa*mix(vec3(1.),entorno,.26)*(.82+.16*luz);
 shaded*=mix(vec3(1.),vec3(1.035,.97,.94),piel);
 shaded*=1.-.16*pelo-.075*mate;

 // El mapa de rugosidad modula los reflejos. En piel y tela sólo queda luz difusa.
 float brillo=smoothstep(.04,.42,spec)*(1.-.68*roughnessFactor);
 float satinado=smoothstep(.16,.245,N.y)*(1.-smoothstep(.27,.41,N.y));
 float banda=smoothstep(.65,.79,clave)*(1.-smoothstep(.8,.93,clave));
 shaded+=vec3(1.,.61,.62)*pelo*(.022*satinado*medio+.035*brillo);
 shaded+=vec3(1.,.74,.68)*(.065*chaleco+.028*guante)*(.32*banda+brillo);
 shaded+=vec3(.8,.88,1.)*metal*(.13*banda+.22*brillo);
 float cruz=implante*smoothstep(.29,.68,baseN.g);
 float detalle=calzado*smoothstep(.065,.22,baseN.r-baseN.g);
 shaded+=albedo*(.55*cruz+.48*detalle);

 // Contraluz fino, sin teñir toda la silueta de azul y rojo.
 float filo=(1.-smoothstep(.10,.34,facing))*smoothstep(-.6,.27,N.y);
 vec3 bordeN=mix(vec3(.42,.034,.047),vec3(.12,.19,.39),smoothstep(-.3,.3,N.x));
 shaded+=bordeN*filo*(.085+.13*pelo+.17*metal+.11*chaleco+.045*guante);
 shaded*=mix(.23,1.,smoothstep(.024,.10,facing));

 // Forma en reposo y luz en los ejes de la cabeza. No se usa el relieve de la mandíbula.
 if(vZonaCara.x>.001){
   vec3 pC=vReposo*1000.;
   vec3 LC=normalize(vLuzCara);
   float mx=abs(pC.x), cy=pC.y;
   float lateral=clamp(-LC.x*1.48,-1.,1.);
   float frontal=smoothstep(-.55,.76,LC.z);
   float parteAlta=smoothstep(858.,894.,cy);
   float mejilla=1.-smoothstep(.16,1.,length((vec2(mx,cy)-vec2(20.,881.))/vec2(15.,11.)));
   // Dos valores de piel y una transición ancha sobre el pómulo.
   float bordeCara=mx+(1.-parteAlta)*10.;
   float dCara=bordeCara*(.57+.23*abs(lateral))+pC.x*lateral*.55-6.5*frontal+3.8;
   float sombraLado=.73*smoothstep(18.,20.,dCara)+.27*smoothstep(4.,25.,dCara);
   float bajo=1.-smoothstep(-.55,.75,cy-(844.7+mx*.44));
   float mandibula=max(bajo,1.-smoothstep(20.,32.,pC.z));
   float sombraFleco=smoothstep(900.,902.,cy+1.4*cos(pC.x*.33)+pC.x*.13);
   float lado=max(sombraLado,.73*sombraFleco);
   // El puente y la base proyectan una sola sombra que cambia de lado durante el giro.
   float nx=pC.x-.20;
   float alturaN=clamp((cy-870.)*.073,0.,1.);
   float caidaN=mix(3.4,1.1,alturaN);
   float difN=nx-lateral*caidaN;
   float nariz=(1.-smoothstep(.05,1.,abs(difN)/(3.8-3.25*alturaN)))*
      smoothstep(868.9,871.2,cy-.32*abs(nx))*(1.-smoothstep(873.1,884.,cy))*(.55+.45*abs(lateral));
   float alaN=(1.-smoothstep(3.1,4.3,abs(nx)+abs(cy-870.85)*2.85))*.70;
   float toque=(1.-smoothstep(.42,1.,length(vec2((nx+1.02*lateral)/1.34,(cy-875.1)/.60))));
   float pliegue=1.-smoothstep(.40,1.,length(vec2((nx-.55)/4.6,(cy-853.9)/.85)));
   float ojos=smoothstep(884.,887.,cy)*(1.-smoothstep(900.,904.,cy))*smoothstep(4.,8.,mx)*(1.-smoothstep(28.,33.,mx));
   vec3 tintaC=albedo;
   // Continuidad en el límite entre la textura nueva y la piel del cuello.
   float menton=(1.-smoothstep(851.,854.8,cy))*smoothstep(18.,29.,pC.z);
   vec3 pielC=vec3(.708,.362,.253);
   tintaC=mix(tintaC,pielC,menton*.95);
   float ambienteC=.85+.09*frontal+.06*smoothstep(.15,1.0,luz);
   vec3 clara=vec3(1.14,.846,.801)*ambienteC;
   vec3 cel=mix(clara,vec3(.72,.426,.496),lado*.94);
   cel*=.955+.045*parteAlta;
   cel*=1.-.15*mejilla*vec3(.02,.96,.47);
   cel*=1.-.53*max(nariz,alaN)*vec3(.63,1.,.76);
   cel*=1.-.33*pliegue;
   cel+=vec3(.42,.42,.30)*toque;
   vec3 iluminada=tintaC*cel;
   // Conservar la tinta del delineado y el contraste de ambos iris.
   float detalleOjo=ojos*max(1.-smoothstep(.14,.28,baseN.g),smoothstep(.48,.69,baseN.g));
   iluminada=mix(iluminada,albedo*vec3(1.15,.94,.97),detalleOjo*.85);
   float cuelloC=vZonaCara.y*(1.-smoothstep(19.,32.,pC.z));
   iluminada=mix(iluminada,vec3(.247,.073,.088),mandibula*.93);
   vec3 cuelloS=mix(vec3(.42,.17,.15),vec3(.114,.033,.045),smoothstep(838.,841.,cy-.14*mx));
   iluminada=mix(iluminada,cuelloS,cuelloC);
   shaded=mix(shaded,iluminada,vZonaCara.x);
 }
`
