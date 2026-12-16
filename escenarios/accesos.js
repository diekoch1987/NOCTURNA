export const links=[]
function link(a,x,z,b,u,v,ta,tb,ra=1.28,rb=1.28){
 links.push({a,x,z,b,u,v,t:ta,r:ra},{a:b,x:u,z:v,b:a,u:x,v:z,t:tb,r:rb})
}
link('',1.84,1.84,'pizza',0,5.91,'Entrar a la pizzería','Salir a Brasil',1.66)
link('',-5,-8.91,'pizza',-5.75,-5.96,'Entrada de servicio','Salir al callejón')
link('socios',0,5.91,'pizza',6.49,-5.7,'Bajar al salón','Subir al club',1.4)
link('socios',6.5,-5.95,'alto',-4,-1.17,'Salir a la terraza','Entrar al club',1.4,1.4)
link('alto',-11.38,-6.63,'radio',-4.1,-3.91,'Entrar a Radio Sur','Salir a la pasarela')
link('',-17.5,2.86,'radio',0,4.06,'Entrar a Radio Sur','Salir a Brasil')
link('',-32,-26,'cine',0,5.98,'Entrar al cine','Salir a la marquesina')
link('',-26,-3,'mercado',0,4.97,'Entrar al mercado','Salir al pasaje')
link('',-32,-8.94,'mercado',-4.9,-5,'Carga y descarga','Salir al norte')
link('',-26,-32,'cine',5.05,-5.9,'Entrada de personal','Salir al pasaje')
link('pizza',-6.83,1.38,'bajo',8.85,0,'Bajar a la bodega','Subir a la cocina')
link('mercado',5,-4.92,'bajo',0,-3.03,'Bajar al depósito','Subir al mercado')
link('cine',-5.1,-5.98,'bajo',-8.85,0,'Bajar a mantenimiento','Subir al cine')
