// NOCTURNAV3GLB: la pose de enlace mide 0,981 y tiene los brazos en T.
// La posición anterior al skinning y el mapa original mantienen las máscaras
// estables al animar o teñir. HD y Liviana comparten la misma geometría.
export function prepararAcabado(s){
 const varying='varying vec3 vReposo;\n'
 s.vertexShader=varying+s.vertexShader.replace('#include <begin_vertex>',
  '#include <begin_vertex>\nvReposo=position;')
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
`
