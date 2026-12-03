'use strict';
// Se ejecuta dentro del Modo Aventura. No crea partidas nuevas ni altera su economía.
let NX_CIUD_PORTAL=false,NX_CIUD_SESSION=null,NX_CIUD_METRICAS=[],NX_CIUD_TRANSICIONES=[],NX_CIUD_GP_ANTES=null,NX_CIUD_GP_PROPIO=null;
function nxSocialCederControl(){
 if(NX_CIUD_GP_PROPIO)return;
 NX_CIUD_GP_ANTES=window.GP_PAUSA;
 NX_CIUD_GP_PROPIO=()=>{const activo=document.getElementById('sSocial')?.classList.contains('on');return (activo&&!document.querySelector('.modal.on,.sob.on,.dlg.on')&&!(typeof cargaVisible==='function'&&cargaVisible()))||!!NX_CIUD_GP_ANTES?.()};
 window.GP_PAUSA=NX_CIUD_GP_PROPIO;
 const bar=document.querySelector('#sSocial .nx-social-bar');if(bar)bar.style.display='none';
}
function nxSocialRestaurarControl(){if(NX_CIUD_GP_PROPIO&&window.GP_PAUSA===NX_CIUD_GP_PROPIO)window.GP_PAUSA=NX_CIUD_GP_ANTES;NX_CIUD_GP_PROPIO=null;NX_CIUD_GP_ANTES=null;}
let NX_SOCIAL_TESTERS=new Set(), NX_SOCIAL_TESTERS_LISTA=false, NX_SOCIAL_AUTORIZANDO=false, NX_SOCIAL_ACCESO=null;
function nxSocialId(){try{return String(sesionJug()?.id||'').trim().toUpperCase()}catch(e){return ''}}
// v492 · El Distrito queda abierto a todos los jugadores con ID oficial (también en la demo). Basta iniciar sesión con
//        el PIN en Mi Perfil. Para volver a dejarlo solo para testers, cambia NX_SOCIAL_PUBLICO a false.
const NX_SOCIAL_PUBLICO=true;
function nxSocialIdValida(){return /^CHH-[0-9]+$/.test(nxSocialId())}
function nxSocialHabilitado(){try{return nxSocialIdValida()&&(NX_SOCIAL_PUBLICO||(NX_SOCIAL_TESTERS_LISTA&&NX_SOCIAL_TESTERS.has(nxSocialId())))}catch(e){return false}}
function nxSocialVisible(){try{return NX_SOCIAL_PUBLICO||nxSocialHabilitado()}catch(e){return false}}
// v492 · Establecimientos que se abren conforme avanzas en la Aventura (la Arena y la Taberna están desde el inicio).
//        sector = id del distrito de la Aventura en mapa.txt. En la demo, lo que queda fuera de demo_distritos se anuncia
//        como versión completa. Las portadas escondidas también aparecen por sector.
const NX_DIST_LUGARES=[
 {id:'arena',nombre:'Arena Heroica',ic:'🃏',txt:'Choques amistosos'},
 {id:'taberna',nombre:'La Taberna',ic:'🍺',txt:'Memoria multiversal'},
 {id:'academia',nombre:'La Academia',ic:'🎓',txt:'Reglamento y Ojo Certero',sector:'puerta',cerrado:'La Academia aún no abre sus aulas, {heroe}.'},
 {id:'atelier',nombre:'Taller de Reliquias',ic:'🧩',txt:'Restauración de reliquias',sector:'mercado',cerrado:'El Taller sigue cerrado, {heroe}: todavía no llegan las reliquias que restauramos aquí.'},
 {id:'archivo_verde',nombre:'El Archivo',ic:'📚',txt:'Códice de Héroes y Galería de portadas',sector:'archivos',cerrado:'El Archivo todavía está ordenando sus tomos, {heroe}.'},
 {id:'posada',nombre:'La Posada',ic:'🛏',txt:'Retos semanales, trofeos y descanso',sector:'santuario',cerrado:'La Posada aún no recibe viajeros, {heroe}: estamos preparando las habitaciones.'},
 {id:'forja',nombre:'Forja Dimensional',ic:'🔨',txt:'Temple perfecto y fundición',sector:'fortaleza',cerrado:'La Forja todavía está fría, {heroe}.'}];
const NX_PORTADAS_SECTOR={fur:'puerta',codice4:'puerta',koatl_rayah:'puerta',bb5:'mercado',fatima:'mercado',meteorix1:'mercado',koatl1:'archivos',seriky:'archivos',coloso:'archivos',koatl_fear:'santuario',xiuh1:'santuario',fear:'santuario',cristal1:'fortaleza',errante:'fortaleza',bb6:'fortaleza'};
function nxSectorAbierto(sec){if(!sec)return true;try{if(EDITOR)return true;const d=DIST.find(x=>x.id===sec);return !d||distritoAbierto(d)}catch(e){return true}}
function nxDistLugar(id){return NX_DIST_LUGARES.find(x=>x.id===id)||null}
function nxDistAbierto(id){const l=nxDistLugar(id);return !l||nxSectorAbierto(l.sector)}
function nxDistRequisito(id){const l=nxDistLugar(id);if(!l||!l.sector)return '';try{if(DEMO&&!DEMO_D.has(l.sector))return 'Versión completa';const d=DIST.find(x=>x.id===l.sector);return 'Se abre en '+String(d?.nombre||l.sector)}catch(e){return ''}}
// v505 · ARCADE NEXOTLAN progresivo: cada máquina se enciende al COMPLETAR un distrito de la Aventura
// (completar = vencer a su guardián; sin guardián, a todos sus rivales). La demo solo alcanza a Koatl.
const NX_ARCADE_REQ={arcade_koatl:'puerta',arcade_mostro:'archivos',arcade_dragon:'fortaleza'};      // v506 · el Caballero de Cristal llega con la Fortaleza de Cristal
const NX_ARCADE_INFO={arcade_koatl:{nombre:'KOATL · LOS TÚNELES PERDIDOS',img:'social/arcades/koatl_lite/ui/titulo.webp',txt:'Recorre los túneles con Koatl: las monedas azules que recolectes se suman a tus monedas de Nexotlan, y vencer al jefe por primera vez da un bono.'},
 arcade_mostro:{nombre:'MOSTROSCOPY',img:'social/arcades/mostroscopy/arte/titulo.webp',txt:'Peleas 8-bit de monstruos: completa el circuito de cuatro rivales y gana el bono del día.'},
 arcade_dragon:{nombre:'EL CABALLERO DE CRISTAL · VUELO DE DRAGÓN',img:'social/arcades/vuelo_dragon/assets/title.webp',txt:'Vuela con Vulcar por los cuatro cielos de Phorus, termina en el podio y toma los cristales naranjas para la Furia del Dragón.'}};
function nxDistritoCompleto(id){try{if(EDITOR)return true;const d=DIST.find(x=>x.id===id);if(!d)return true;if(DEMO&&!DEMO_D.has(id))return false;if(!distritoAbierto(d))return false;
 const pr=progresoDistrito(d);return pr.guard.length?pr.guard.every(p=>vencido(p.id)):pr.tot>0&&pr.ven>=pr.tot}catch(e){return true}}
function nxArcadeAbierta(id){const r=NX_ARCADE_REQ[id];return !r||nxDistritoCompleto(r)}
function nxArcadeRequisito(id){const r=NX_ARCADE_REQ[id];try{if(DEMO&&!DEMO_D.has(r))return 'llega con la versión completa del Modo Aventura';return 'se enciende al completar '+String(DIST.find(x=>x.id===r)?.nombre||r)+' en la Aventura'}catch(e){return 'se enciende más adelante en tu Aventura'}}
function nxDistCerrados(){const r={};
 for(const id in NX_ARCADE_REQ)if(!nxArcadeAbierta(id))r[id]=(NX_ARCADE_INFO[id]?.nombre||'ARCADE')+' · '+nxArcadeRequisito(id);for(const l of NX_DIST_LUGARES){if(!l.sector||nxDistAbierto(l.id))continue;let fin;try{fin=DEMO&&!DEMO_D.has(l.sector)?'Esta parte del Distrito llega con la versión completa del Modo Aventura.':'Abriremos cuando llegues a '+String(DIST.find(x=>x.id===l.sector)?.nombre||l.sector)+' en la Aventura. ¡Te espero!'}catch(e){fin='Abriremos más adelante en tu Aventura.'}r[l.id]=l.cerrado+'|'+fin}return r}
function nxDistCandado(id){if(nxDistAbierto(id))return false;const l=nxDistLugar(id);try{toast('🔒 '+l.nombre+' · '+nxDistRequisito(id))}catch(e){}return true}
function nxPortadaVisible(o){return !!o&&nxSectorAbierto(NX_PORTADAS_SECTOR[o.id])}
function nxSocialTestersConfig(lista){
 NX_SOCIAL_TESTERS=new Set((Array.isArray(lista)?lista:[]).map(x=>String(x).trim().toUpperCase()).filter(x=>/^CHH-[0-9]+$/.test(x)));NX_SOCIAL_TESTERS_LISTA=true;
 const menu=document.getElementById('sMenu');const btn=document.getElementById('mnCiudadela');
 if(btn&&!nxSocialVisible())btn.remove();
 else if(!btn&&menu?.classList.contains('on')&&nxSocialVisible()&&typeof pintarMenu==='function'){pintarMenu()}
}
async function nxSocialLeerTesters(){try{const r=await fetch('assets/nexotlan/testers.txt',{cache:'no-cache'});if(!r.ok)throw Error('Lista no disponible');nxSocialTestersConfig((await r.text()).split(/\r?\n/).map(x=>x.replace(/#.*/,'').trim()))}catch(e){if(!NX_SOCIAL_TESTERS_LISTA)nxSocialTestersConfig([])}}
// Repaired PC HTML has no boot hook. This fetch also covers it without changing its access patch.
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',nxSocialLeerTesters,{once:true});else nxSocialLeerTesters();
function nxSocialFrameAutorizado(w){const f=document.getElementById('nxSocialFrame');return !!(NX_SOCIAL_ACCESO&&NX_CIUD_SESSION&&f?.contentWindow===w&&NX_SOCIAL_ACCESO.uid===nxSocialId()&&nxSocialHabilitado())}

function nxSocialCerrar(force=false){if(NX_CIUD_RETORNO&&!force)return;nxSocialAguaParar();window.nxAcademiaCerrar?.();nxSocialDesmontarArena();nxSocialCancelarVoz();NX_CIUD_CHAT=false;NX_CIUD_PORTAL=false;NX_CIUD_RETORNO=null;NX_CIUD_SERVICIO=null;nxSocialCancelarCarga();if(NX_CIUD_VOLVER_ORIGINAL){window.volver=NX_CIUD_VOLVER_ORIGINAL;NX_CIUD_VOLVER_ORIGINAL=null}nxSocialPausa(false,true);nxSocialRestaurarControl();if(NX_CIUD_SESSION){NX_CIUD_SESSION.close();NX_CIUD_SESSION=null}NX_SOCIAL_ACCESO=null;const f=document.getElementById('nxSocialFrame');if(f&&f.getAttribute('src')!=='about:blank')f.src='about:blank'}
// R14: local exploration rewards, owned and persisted by the active adventure slot.
const NX_R14_RECOMPENSAS = [{"id":"r14_azul_00","tipo":"azul","v":1,"p":[[-5.0,0.0,72.0]]},{"id":"r14_azul_01","tipo":"azul","v":1,"p":[[-5.0,0.0,62.0]]},{"id":"r14_azul_02","tipo":"azul","v":1,"p":[[-16.5,0.0,61.0]]},{"id":"r14_azul_03","tipo":"azul","v":1,"p":[[5.0,0.0,68.5]]},{"id":"r14_azul_04","tipo":"azul","v":1,"p":[[10.0,0.0,61.0]]},{"id":"r14_azul_05","tipo":"azul","v":1,"p":[[17.5,0.0,54.5]]},{"id":"r14_azul_06","tipo":"azul","v":1,"p":[[0.0,0.964,27.5]]},{"id":"r14_azul_07","tipo":"azul","v":1,"p":[[0.0,2.507,23.5]]},{"id":"r14_azul_08","tipo":"azul","v":1,"p":[[0.0,4.243,19.0]]},{"id":"r14_azul_09","tipo":"azul","v":1,"p":[[-27.5,6.75,-3.0]]},{"id":"r14_azul_10","tipo":"azul","v":1,"p":[[-34.0,9.257,-3.0]]},{"id":"r14_azul_11","tipo":"azul","v":1,"p":[[28.0,6.943,-3.0]]},{"id":"r14_azul_12","tipo":"azul","v":1,"p":[[34.5,9.45,-3.0]]},{"id":"r14_azul_13","tipo":"azul","v":1,"p":[[0.0,7.329,-24.0]]},{"id":"r14_azul_14","tipo":"azul","v":1,"p":[[0.0,9.643,-30.0]]},{"id":"r14_azul_15","tipo":"azul","v":1,"p":[[0.0,17.743,-81.0]]},{"id":"r14_azul_16","tipo":"azul","v":1,"p":[[0.0,20.057,-87.0]]},{"id":"r14_azul_17","tipo":"azul","v":1,"p":[[0.0,24.493,-122.5]]},{"id":"r14_roja_oeste","tipo":"roja","v":10,"p":[[-31,0,48]]},{"id":"r14_roja_este","tipo":"roja","v":10,"p":[[34,0,40]]},{"id":"r14_roja_mercado","tipo":"roja","v":10,"p":[[-25,0,31]]},{"id":"r14_roja_central","tipo":"roja","v":10,"p":[[31,5.4,-11]]},{"id":"r14_cofre_oeste","tipo":"cofre","v":15,"p":[[-35,5.4,-1],[-34,5.4,-1],[-19,5.4,-7]]},{"id":"r14_cofre_este","tipo":"cofre","v":15,"p":[[35,5.4,-1],[34,5.4,-1],[19,5.4,-7]]},{"id":"r14_cofre_norte","tipo":"cofre","v":15,"p":[[5,16.2,-74],[-5,16.2,-74],[7,16.2,-72]]},{"id":"r14_roja_extra_01","tipo":"roja","v":10,"p":[[-119,21.6,-102]]},{"id":"r14_roja_extra_02","tipo":"roja","v":10,"p":[[135,16.2,-80]]},{"id":"r14_azul_018","tipo":"azul","v":1,"p":[[69.0,27.0,-112.0]]},{"id":"r14_azul_019","tipo":"azul","v":1,"p":[[-54.5,16.2,-100.5]]},{"id":"r14_azul_020","tipo":"azul","v":1,"p":[[58.5,21.6,-60.5]]},{"id":"r14_azul_021","tipo":"azul","v":1,"p":[[-49.0,10.8,-36.0]]},{"id":"r14_azul_022","tipo":"azul","v":1,"p":[[43.0,10.8,-34.0]]},{"id":"r14_azul_023","tipo":"azul","v":1,"p":[[90.5,20.636,-63.0]]},{"id":"r14_azul_024","tipo":"azul","v":1,"p":[[-25.0,15.621,-52.5]]},{"id":"r14_azul_025","tipo":"azul","v":1,"p":[[-28.0,21.6,-92.0]]},{"id":"r14_azul_026","tipo":"azul","v":1,"p":[[-82.5,17.55,-100.5]]},{"id":"r14_azul_027","tipo":"azul","v":1,"p":[[71.5,21.793,-85.5]]},{"id":"r14_azul_028","tipo":"azul","v":1,"p":[[26.5,16.2,-54.0]]},{"id":"r14_azul_029","tipo":"azul","v":1,"p":[[0.0,15.236,-51.5]]},{"id":"r14_azul_030","tipo":"azul","v":1,"p":[[21.0,10.8,-34.0]]},{"id":"r14_azul_031","tipo":"azul","v":1,"p":[[19.5,5.4,15.0]]},{"id":"r14_azul_032","tipo":"azul","v":1,"p":[[-19.5,5.4,15.0]]},{"id":"r14_azul_033","tipo":"azul","v":1,"p":[[0.0,21.6,-105.0]]},{"id":"r14_azul_034","tipo":"azul","v":1,"p":[[41.5,19.093,-63.0]]},{"id":"r14_azul_035","tipo":"azul","v":1,"p":[[81.0,27.0,-100.0]]},{"id":"r14_azul_036","tipo":"azul","v":1,"p":[[106.5,16.2,-60.5]]},{"id":"r14_azul_037","tipo":"azul","v":1,"p":[[6.0,5.4,3.5]]},{"id":"r14_azul_038","tipo":"azul","v":1,"p":[[74.5,21.6,-60.5]]},{"id":"r14_azul_039","tipo":"azul","v":1,"p":[[-39.0,17.743,-103.0]]},{"id":"r14_roja_extra_03","tipo":"roja","v":10,"p":[[56,10.8,-37]]},{"id":"r14_roja_extra_04","tipo":"roja","v":10,"p":[[65,27,-125]]},{"id":"r14_azul_040","tipo":"azul","v":1,"p":[[-13.5,21.6,-92.0]]},{"id":"r14_azul_041","tipo":"azul","v":1,"p":[[-96.5,21.6,-100.5]]},{"id":"r14_azul_042","tipo":"azul","v":1,"p":[[66.5,26.614,-98.0]]},{"id":"r14_azul_043","tipo":"azul","v":1,"p":[[-68.5,16.2,-100.5]]},{"id":"r14_azul_044","tipo":"azul","v":1,"p":[[0.0,0.0,49.0]]},{"id":"r14_azul_045","tipo":"azul","v":1,"p":[[-25.0,10.8,-40.0]]},{"id":"r14_azul_046","tipo":"azul","v":1,"p":[[-6.0,5.4,-2.0]]},{"id":"r14_azul_047","tipo":"azul","v":1,"p":[[-8.0,16.2,-61.5]]},{"id":"r14_azul_048","tipo":"azul","v":1,"p":[[-18.5,0.0,48.5]]},{"id":"r14_azul_049","tipo":"azul","v":1,"p":[[4.0,11.186,-41.0]]},{"id":"r14_azul_050","tipo":"azul","v":1,"p":[[8.0,16.2,-60.0]]},{"id":"r14_azul_051","tipo":"azul","v":1,"p":[[-6.0,5.4,9.5]]},{"id":"r14_azul_052","tipo":"azul","v":1,"p":[[26.5,12.15,-43.5]]},{"id":"r14_azul_053","tipo":"azul","v":1,"p":[[-29.0,21.6,-103.0]]},{"id":"r14_azul_054","tipo":"azul","v":1,"p":[[21.0,5.4,4.5]]},{"id":"r14_azul_055","tipo":"azul","v":1,"p":[[4.0,5.4,-6.5]]},{"id":"r14_azul_056","tipo":"azul","v":1,"p":[[11.0,10.8,-34.0]]},{"id":"r14_azul_057","tipo":"azul","v":1,"p":[[-23.0,5.4,5.5]]},{"id":"r14_azul_058","tipo":"azul","v":1,"p":[[69.0,21.6,-68.5]]},{"id":"r14_azul_059","tipo":"azul","v":1,"p":[[8.5,5.4,15.0]]},{"id":"r14_azul_060","tipo":"azul","v":1,"p":[[116.0,16.2,-60.5]]},{"id":"r14_azul_061","tipo":"azul","v":1,"p":[[-41.5,10.8,-8.0]]},{"id":"r14_azul_062","tipo":"azul","v":1,"p":[[33.5,16.2,-60.0]]},{"id":"r14_azul_063","tipo":"azul","v":1,"p":[[0.0,21.6,-96.0]]},{"id":"r14_azul_064","tipo":"azul","v":1,"p":[[0.0,21.6,-114.0]]},{"id":"r14_azul_065","tipo":"azul","v":1,"p":[[49.5,21.6,-60.0]]},{"id":"r14_azul_066","tipo":"azul","v":1,"p":[[2.5,0.0,77.0]]},{"id":"r14_azul_067","tipo":"azul","v":1,"p":[[-4.0,12.343,-44.0]]},{"id":"r14_roja_extra_05","tipo":"roja","v":10,"p":[[-64,16.2,-120]]},{"id":"r14_azul_068","tipo":"azul","v":1,"p":[[98.5,17.55,-63.0]]},{"id":"r14_azul_069","tipo":"azul","v":1,"p":[[41.5,10.8,-7.5]]},{"id":"r14_roja_extra_06","tipo":"roja","v":10,"p":[[55,21.6,-54]]},{"id":"r14_azul_070","tipo":"azul","v":1,"p":[[82.0,27.0,-112.0]]},{"id":"r14_azul_071","tipo":"azul","v":1,"p":[[66.5,21.6,-60.5]]},{"id":"r14_azul_072","tipo":"azul","v":1,"p":[[61.0,21.6,-68.5]]},{"id":"r14_azul_073","tipo":"azul","v":1,"p":[[-46.5,16.2,-100.5]]},{"id":"r14_azul_074","tipo":"azul","v":1,"p":[[0.0,27.0,-130.0]]},{"id":"r14_azul_075","tipo":"azul","v":1,"p":[[4.0,0.0,56.0]]},{"id":"r14_azul_076","tipo":"azul","v":1,"p":[[-11.5,5.4,15.0]]},{"id":"r14_azul_077","tipo":"azul","v":1,"p":[[-4.0,10.8,-36.5]]},{"id":"r14_azul_078","tipo":"azul","v":1,"p":[[0.0,16.2,-59.0]]},{"id":"r14_azul_079","tipo":"azul","v":1,"p":[[-89.5,20.25,-103.0]]},{"id":"r14_azul_080","tipo":"azul","v":1,"p":[[-41.0,10.8,-0.5]]},{"id":"r14_azul_081","tipo":"azul","v":1,"p":[[71.5,24.493,-92.5]]},{"id":"r14_azul_082","tipo":"azul","v":1,"p":[[4.0,0.0,42.5]]},{"id":"r14_azul_083","tipo":"azul","v":1,"p":[[-104.0,21.6,-100.5]]},{"id":"r14_azul_084","tipo":"azul","v":1,"p":[[73.5,27.0,-100.0]]},{"id":"r14_azul_085","tipo":"azul","v":1,"p":[[-4.0,0.0,43.0]]},{"id":"r14_azul_086","tipo":"azul","v":1,"p":[[-6.0,21.6,-92.0]]},{"id":"r14_azul_087","tipo":"azul","v":1,"p":[[66.0,27.0,-105.5]]},{"id":"r14_azul_088","tipo":"azul","v":1,"p":[[-4.0,0.0,55.0]]},{"id":"r14_azul_089","tipo":"azul","v":1,"p":[[41.0,10.8,-0.5]]},{"id":"r14_azul_090","tipo":"azul","v":1,"p":[[-20.5,21.6,-92.0]]},{"id":"r14_azul_091","tipo":"azul","v":1,"p":[[-75.5,16.2,-100.5]]},{"id":"r14_azul_092","tipo":"azul","v":1,"p":[[-43.0,10.8,-32.5]]},{"id":"r14_azul_093","tipo":"azul","v":1,"p":[[-4.0,5.4,-8.5]]},{"id":"r14_azul_094","tipo":"azul","v":1,"p":[[-6.0,16.2,-55.0]]},{"id":"r14_azul_095","tipo":"azul","v":1,"p":[[0.0,5.4,6.5]]},{"id":"r14_azul_096","tipo":"azul","v":1,"p":[[-25.0,13.307,-46.5]]},{"id":"r14_azul_097","tipo":"azul","v":1,"p":[[49.0,10.8,-36.0]]},{"id":"r14_azul_098","tipo":"azul","v":1,"p":[[-18.5,0.0,55.0]]},{"id":"r14_azul_099","tipo":"azul","v":1,"p":[[4.0,13.5,-47.0]]},{"id":"r14_azul_100","tipo":"azul","v":1,"p":[[26.5,10.8,-37.0]]},{"id":"r14_azul_101","tipo":"azul","v":1,"p":[[66.5,23.143,-89.0]]},{"id":"r14_azul_102","tipo":"azul","v":1,"p":[[4.5,10.8,-34.0]]},{"id":"r14_azul_103","tipo":"azul","v":1,"p":[[0.0,5.4,13.0]]},{"id":"r14_azul_104","tipo":"azul","v":1,"p":[[4.0,0.0,62.5]]},{"id":"r14_azul_105","tipo":"azul","v":1,"p":[[122.0,16.2,-61.0]]},{"id":"r14_azul_106","tipo":"azul","v":1,"p":[[17.5,0.0,48.5]]},{"id":"r14_azul_107","tipo":"azul","v":1,"p":[[6.0,5.4,9.5]]},{"id":"r14_azul_108","tipo":"azul","v":1,"p":[[-34.0,19.671,-100.5]]},{"id":"r14_azul_109","tipo":"azul","v":1,"p":[[23.0,5.4,10.0]]},{"id":"r14_azul_110","tipo":"azul","v":1,"p":[[5.0,16.2,-55.0]]},{"id":"r14_azul_111","tipo":"azul","v":1,"p":[[0.0,5.4,-13.0]]},{"id":"r14_azul_112","tipo":"azul","v":1,"p":[[-62.5,16.2,-100.5]]},{"id":"r14_azul_113","tipo":"azul","v":1,"p":[[15.5,0.0,60.0]]},{"id":"r14_azul_114","tipo":"azul","v":1,"p":[[25.0,14.079,-48.5]]},{"id":"r14_azul_115","tipo":"azul","v":1,"p":[[-5.5,5.4,15.0]]},{"id":"r14_azul_116","tipo":"azul","v":1,"p":[[14.0,5.4,15.0]]},{"id":"r14_azul_117","tipo":"azul","v":1,"p":[[0.0,5.4,-18.5]]},{"id":"r14_azul_118","tipo":"azul","v":1,"p":[[-6.0,5.4,4.0]]},{"id":"r14_azul_119","tipo":"azul","v":1,"p":[[-23.0,5.4,-0.0]]},{"id":"r14_azul_120","tipo":"azul","v":1,"p":[[-28.0,21.6,-97.5]]},{"id":"r14_azul_121","tipo":"azul","v":1,"p":[[23.0,5.4,-0.5]]},{"id":"r14_azul_122","tipo":"azul","v":1,"p":[[0.0,0.0,66.5]]},{"id":"r14_azul_123","tipo":"azul","v":1,"p":[[-3.0,0.0,77.0]]},{"id":"r14_azul_124","tipo":"azul","v":1,"p":[[0.0,0.0,39.0]]},{"id":"r14_azul_125","tipo":"azul","v":1,"p":[[-23.0,5.4,11.0]]},{"id":"r14_azul_126","tipo":"azul","v":1,"p":[[0.0,16.2,-76.0]]},{"id":"r14_azul_127","tipo":"azul","v":1,"p":[[4.0,8.486,-27.0]]},{"id":"r14_azul_128","tipo":"azul","v":1,"p":[[-4.0,8.486,-27.0]]},{"id":"r14_azul_129","tipo":"azul","v":1,"p":[[32.5,16.2,-55.0]]},{"id":"r14_azul_130","tipo":"azul","v":1,"p":[[0.0,0.0,72.5]]},{"id":"r14_azul_131","tipo":"azul","v":1,"p":[[-109.5,21.6,-100.5]]},{"id":"r14_azul_132","tipo":"azul","v":1,"p":[[16.0,10.8,-34.0]]},{"id":"r14_azul_133","tipo":"azul","v":1,"p":[[6.0,5.4,-1.5]]},{"id":"r14_azul_134","tipo":"azul","v":1,"p":[[0.0,0.0,59.5]]},{"id":"r14_azul_135","tipo":"azul","v":1,"p":[[-5.0,0.0,67.0]]},{"id":"r14_azul_136","tipo":"azul","v":1,"p":[[94.5,19.093,-60.5]]},{"id":"r14_azul_137","tipo":"azul","v":1,"p":[[-4.0,14.079,-48.5]]},{"id":"r14_azul_138","tipo":"azul","v":1,"p":[[66.5,24.879,-93.5]]},{"id":"r14_azul_139","tipo":"azul","v":1,"p":[[4.0,6.364,-21.5]]},{"id":"r14_azul_140","tipo":"azul","v":1,"p":[[-4.0,6.364,-21.5]]},{"id":"r14_azul_141","tipo":"azul","v":1,"p":[[4.0,0.0,30.0]]},{"id":"r14_azul_142","tipo":"azul","v":1,"p":[[-4.0,0.0,30.0]]},{"id":"r14_azul_143","tipo":"azul","v":1,"p":[[38.0,17.743,-60.0]]},{"id":"r14_azul_144","tipo":"azul","v":1,"p":[[4.0,5.207,16.5]]},{"id":"r14_azul_145","tipo":"azul","v":1,"p":[[0.0,0.0,32.5]]},{"id":"r14_azul_146","tipo":"azul","v":1,"p":[[46.0,20.829,-63.0]]},{"id":"r14_azul_147","tipo":"azul","v":1,"p":[[69.0,27.0,-102.0]]},{"id":"r14_azul_148","tipo":"azul","v":1,"p":[[-9.5,0.0,61.0]]},{"id":"r14_azul_149","tipo":"azul","v":1,"p":[[4.0,3.471,21.0]]},{"id":"r14_azul_150","tipo":"azul","v":1,"p":[[-4.0,3.471,21.0]]},{"id":"r14_azul_151","tipo":"azul","v":1,"p":[[4.0,1.736,25.5]]},{"id":"r14_azul_152","tipo":"azul","v":1,"p":[[-4.0,1.736,25.5]]},{"id":"r14_azul_153","tipo":"azul","v":1,"p":[[-4.0,10.414,-32.0]]},{"id":"r14_azul_154","tipo":"azul","v":1,"p":[[111.5,16.2,-60.5]]},{"id":"r14_azul_155","tipo":"azul","v":1,"p":[[102.0,16.2,-60.5]]},{"id":"r14_azul_156","tipo":"azul","v":1,"p":[[54.0,21.6,-60.0]]},{"id":"r14_azul_157","tipo":"azul","v":1,"p":[[5.0,0.0,73.0]]},{"id":"r14_azul_158","tipo":"azul","v":1,"p":[[4.0,0.0,51.5]]},{"id":"r14_azul_159","tipo":"azul","v":1,"p":[[0.0,21.6,-91.5]]},{"id":"r14_azul_160","tipo":"azul","v":1,"p":[[0.0,21.6,-100.5]]},{"id":"r14_azul_161","tipo":"azul","v":1,"p":[[0.0,21.6,-109.5]]},{"id":"r14_azul_162","tipo":"azul","v":1,"p":[[0.0,10.8,-39.0]]},{"id":"r14_azul_163","tipo":"azul","v":1,"p":[[4.0,5.4,-11.0]]},{"id":"r14_azul_164","tipo":"azul","v":1,"p":[[4.0,0.0,47.0]]},{"id":"r14_azul_165","tipo":"azul","v":1,"p":[[0.0,10.8,-34.5]]},{"id":"r14_azul_166","tipo":"azul","v":1,"p":[[87.0,21.6,-60.5]]},{"id":"r14_azul_167","tipo":"azul","v":1,"p":[[-3.0,18.9,-84.0]]},{"id":"r14_azul_168","tipo":"azul","v":1,"p":[[0.0,12.921,-45.5]]},{"id":"r14_azul_169","tipo":"azul","v":1,"p":[[69.0,21.6,-64.0]]}];
// v496 · Altares de los Monjes: 6 escondidos en puntos ciegos (p = puntos alternos; Godot usa el primero con suelo y cielo abierto).
//        Cada uno +5 monedas una sola vez; al encender los 6, +15 extra y el título «Peregrino del Distrito».
const NX_ALTARES=[{"id":"r14_altar_1","tipo":"altar","v":5,"p":[[-64.75,16.2,-86.25],[-66.75,16.2,-86.25],[-64.25,16.2,-85.75]]},{"id":"r14_altar_2","tipo":"altar","v":5,"p":[[116.25,16.2,-83.25],[115.25,16.2,-84.25]]},{"id":"r14_altar_3","tipo":"altar","v":5,"p":[[-127.75,21.6,-115.75],[-128.25,21.6,-115.25],[-128.25,21.6,-117.75]]},{"id":"r14_altar_4","tipo":"altar","v":5,"p":[[60.75,10.8,-16.25],[60.75,10.8,-14.25],[60.75,10.8,-13.25]]},{"id":"r14_altar_5","tipo":"altar","v":5,"p":[[93.25,27.0,-136.75]]},{"id":"r14_altar_6","tipo":"altar","v":5,"p":[[-21.75,21.6,-113.25]]}];
NX_R14_RECOMPENSAS.push(...NX_ALTARES);
// v496 · Sitios de carta interactiva del Distrito (como en las rutas): gastas 1 copia de tu cofre (nunca de tu baraja)
//        y se abre el cofre enterrado que guardan. p = dónde te paras; giro = hacia dónde queda el obstáculo.
const NX_DIST_SITIOS=[
 {id:'sit_1',efecto:'revelar',nivel:1,v:40,giro:225,p:[-42.75,0,58.75],nombre:'Tierra removida del Mercado Bajo',pista:'Algo brilla bajo la tierra'},
 {id:'sit_2',efecto:'romper',nivel:1,v:40,giro:315,p:[34.25,5.4,14.75],nombre:'Derrumbe junto a la Plaza',pista:'Unas rocas tapan un rincón'},
 {id:'sit_3',efecto:'revelar',nivel:1,v:40,giro:90,p:[-51.75,16.2,-86.25],nombre:'Jardín revuelto',pista:'Alguien enterró algo aquí'},
 {id:'sit_4',efecto:'purificar',nivel:1,v:60,giro:135,p:[-94.75,21.6,-113.75],nombre:'Sello del Santuario',pista:'Energía negativa sella un cofre'},
 {id:'sit_5',efecto:'romper',nivel:1,v:40,giro:180,p:[79.25,27,-137.75],nombre:'Muro caído del Barrio Alto',pista:'Las rocas esconden algo'}];
function nxSitiosReg(){const r=S?.distrito_sit;return r&&typeof r==='object'&&!Array.isArray(r)?r:{}}
function nxSitiosEscena(){const r=nxSitiosReg();return NX_DIST_SITIOS.map(o=>({id:o.id,ef:o.efecto,p:o.p,giro:o.giro,v:o.v,usado:!!r[o.id]}))}
async function nxSitioDistrito(id,m){
 const ack=(ok,txt='')=>NX_CIUD_SESSION?.send({tipo:'sitio_r33',id,ok,txt});
 const st=NX_DIST_SITIOS.find(x=>x.id===id),p=m?.pos;
 if(!st||!NX_CIUD_SESSION||!S||S!==NX_R14_PARTIDA||SLOT!==NX_R14_SLOT||EDITOR||NX_CIUD_RETORNO||NX_CIUD_CARGA||NX_CIUD_PAUSA||NX_CIUD_DIALOGO||typeof elegirCartaInt!=='function'){ack(false);return}
 if(!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)||Math.hypot(p[0]-st.p[0],p[2]-st.p[2])>2.8||Math.abs(p[1]-st.p[1])>1.3){ack(false,'Acércate al anillo.');return}
 if(nxSitiosReg()[id]){ack(false);return}
 try{sonActivar().load()}catch(e){}
 const ef=EFECTO_INT[st.efecto]||['✦',st.efecto.toUpperCase(),''],L=cartasDeSitio(st),mias=L.filter(c=>libresDe(c)>0);
 NX_CIUD_DIALOGO=true;NX_CIUD_SESSION.send({tipo:'pausa_ui',on:true});
 let c=null;try{c=await elegirCartaInt(st,ef,L,mias)}catch(e){console.error(e)}
 NX_CIUD_DIALOGO=false;NX_CIUD_SESSION?.send({tipo:'pausa_ui',on:false});nxSocialFocus();
 if(!c||libresDe(c)<=0||!NX_CIUD_SESSION||nxSitiosReg()[id]){ack(false);return}
 const antCol=S.col,antSit=S.distrito_sit,mon=S.monedas,u=S.u,n=Number(mon||0);
 try{S.col={...S.col};S.col[c]--;if(S.col[c]<=0)delete S.col[c];S.distrito_sit={...nxSitiosReg(),[id]:c};S.monedas=n+st.v;S.u=Date.now();const slots=leerSlots();slots[SLOT]=S;localStorage.setItem(SLOTS_KEY,JSON.stringify(slots))}
 catch(e){S.col=antCol;if(antSit===undefined)delete S.distrito_sit;else S.distrito_sit=antSit;S.monedas=mon;S.u=u;ack(false,'No se pudo guardar. No se gastó la carta.');return}
 try{if(S.nuevas&&!S.col[c])delete S.nuevas[c]}catch(e){}
 try{if(!window.CHH_STEAM)nubeSlot(SLOT,S)}catch(e){}
 const hechos=NX_DIST_SITIOS.filter(o=>S.distrito_sit[o.id]).length;try{window.nxActContar?.('sitios',hechos)}catch(e){}
 ack(true,`${ef[0]} ${nomC(c)} · ¡Cofre enterrado! +${st.v} monedas (${hechos}/${NX_DIST_SITIOS.length})`);
 try{if(!MUTE){sonActivar().cloneNode().play().catch(()=>{});setTimeout(()=>sonMonedas(),1300)}}catch(e){}
 try{const h=$('hMon');if(h)h.innerHTML='<i class="mn"></i> '+(S.monedas||0);nxSocialHud()}catch(e){}
}
function nxAltaresEncendidos(){const r=nxR14Registro();return NX_ALTARES.filter(o=>r[o.id]===1).length}
// v489 · Portadas de cómic coleccionables: 15 escondidas en el Distrito (p = punto, z = zona) y 8 de premio (r = [contador, meta, texto]).
const NX_PORTADAS=[{"id":"koatl1","a":0,"t":"Koatl el Defensor #1","s":"Re-edición de aniversario a color","c":"Códex Cómics · Yair Artz","g":"koatl","p":[-55.75,16.2,-112.25],"z":"el Herbolario"},{"id":"cristal1","a":1,"t":"El Caballero de Cristal · Tomo 1","s":"","c":"Códex Cómics · Luis Reyes y Yair Artz","g":"cristal","p":[61.25,21.6,-47.75],"z":"el Foro de los Artesanos"},{"id":"codice4","a":2,"t":"Códice Infinito #4","s":"Códices Infinitos","c":"Estudio Paltik","g":"paltik","p":[-30.75,0,34.25],"z":"la tienda del Doctor Sitho"},{"id":"koatl_rayah","a":3,"t":"Koatl el Defensor × Rayah the Genie","s":"Crossover","c":"Yair Artz · Ruy F.","g":"koatl","p":[26.75,5.4,-18.25],"z":"la Plaza Central"},{"id":"meteorix1","a":4,"t":"Meteorix 5.9 #1","s":"No aprobado","c":"Meteorix 5.9","g":"meteorix","p":[63.25,10.8,-26.25],"z":"el Barrio Este"},{"id":"xiuh1","a":5,"t":"Xiuhcóatl, la Serpiente de Fuego","s":"«Choquiztli moteca, ixayotl pixahui»","c":"Estudio Paltik","g":"paltik","p":[22.75,16.2,-72.25],"z":"la Acrópolis"},{"id":"xiuh2","a":6,"t":"Xiuhcóatl, la Serpiente de Fuego","s":"Con raíces fuertes…","c":"Estudio Paltik","g":"paltik","r":["temple_s",3,"Logra rango S en Temple perfecto 3 veces (Forja)"]},{"id":"meteorix30","a":7,"t":"Meteorix 5.9 #30","s":"El gran final","c":"Meteorix 5.9","g":"meteorix","r":["dias_completos",3,"Completa todos los encargos del día en 3 días distintos"]},{"id":"koatl_fear","a":8,"t":"Koatl / Fear","s":"Crossover","c":"Chucho Mendoza · Yair Artz","g":"koatl","p":[-105.75,21.6,-119.75],"z":"el Santuario Verde"},{"id":"angel","a":9,"t":"Ángel Mecánico · Capítulo 1","s":"機械天使","c":"Gustavo Oribe Mendieta","g":"indie","r":["ojo_aciertos",100,"Identifica 100 cartas en Ojo Certero (Academia)"]},{"id":"koatl_conv","a":10,"t":"Koatl el Defensor: Convergencia Latina","s":"","c":"Códex Cómics · Yair Artz","g":"koatl","r":["semanas_completas",2,"Cobra los 3 retos semanales en 2 semanas distintas (Posada)"]},{"id":"fatima","a":11,"t":"Crónicas de Fátima","s":"","c":"Momentum Comics","g":"momentum","p":[-63.25,10.8,-26.25],"z":"los Jardines del Oeste"},{"id":"monito","a":12,"t":"Las Desventuras de El Monito","s":"","c":"Historieta independiente","g":"indie","r":["memoria",25,"Completa 25 partidas de Memoria (Taberna)"]},{"id":"fear","a":13,"t":"Fear · Metamorfosis","s":"","c":"Chucho Mendoza","g":"indie","p":[-25.75,16.2,-72.25],"z":"la Acrópolis"},{"id":"seriky","a":14,"t":"Zeraky #1","s":"","c":"Dreamfields Comics","g":"indie","p":[-75.75,16.2,-119.75],"z":"los Jardines Colgantes"},{"id":"coloso","a":15,"t":"El Canto del Coloso","s":"","c":"La Letra M","g":"indie","p":[23.25,21.6,-112.25],"z":"el Observatorio"},{"id":"codices1","a":16,"t":"Códices Infinitos #1","s":"","c":"Estudio Paltik · Fernando García, Fabián Quintero, Marco D. Carrillo","g":"paltik","r":["fundiciones",15,"Funde 15 cartas en la Forja"]},{"id":"twoqueens","a":17,"t":"The Two Queens","s":"Wonderland Legend Saga","c":"Gyrhs","g":"indie","r":["reliquias",20,"Restaura 20 reliquias (Taller)"]},{"id":"kokoro","a":18,"t":"KokoRo! NG · Vol. 2","s":"New Generation of Comic Creators","c":"Revista KokoRo!","g":"indie","r":["perfectas",5,"Obtén 5/5 en 5 pruebas de la Academia"]},{"id":"fur","a":19,"t":"What is Fur?","s":"One shot · 2018","c":"Enrique Ramírez","g":"indie","p":[-28.75,0,61.25],"z":"el Mercado Bajo"},{"id":"bb6","a":20,"t":"The Brotherhood of Black Bones #06","s":"","c":"Momentum Comics","g":"momentum","p":[127.25,16.2,-83.25],"z":"la Dársena Baja"},{"id":"bb5","a":21,"t":"The Brotherhood of Black Bones #05","s":"","c":"Momentum Comics","g":"momentum","p":[63.25,21.6,-72.75],"z":"el Taller de Reliquias"},{"id":"errante","a":22,"t":"Errante #1","s":"","c":"Momentum Comics","g":"momentum","p":[98.25,27,-128.25],"z":"el Barrio Alto"}];
const NX_PORTADAS_SERIES=[{id:'koatl',n:'Koatl el Defensor'},{id:'cristal',n:'El Caballero de Cristal'},{id:'meteorix',n:'Meteorix 5.9'},{id:'paltik',n:'Estudio Paltik'},{id:'momentum',n:'Momentum Comics'},{id:'indie',n:'Historieta independiente'}];
function nxPortadasTengo(){const e=S?.distrito_act;const p=e&&typeof e==='object'?e.portadas:null;return p&&typeof p==='object'&&!Array.isArray(p)?p:{}}
let NX_R14_FALLBACK=false, NX_R14_PARTIDA=null, NX_R14_SLOT=-1;
function nxR14Registro(){const r=S?.distrito_r14;return r&&typeof r==='object'&&!Array.isArray(r)?r:{}}
function nxR14Cofres(){const r=nxR14Registro();return NX_R14_RECOMPENSAS.filter(o=>o.tipo==='cofre'&&r[o.id]===1).length}
function nxR14Disponibles(){const r=nxR14Registro();return NX_R14_FALLBACK?[]:NX_R14_RECOMPENSAS.filter(o=>r[o.id]!==1).map(({id,tipo,p})=>({id,tipo,p}))}
function nxR14Escena(){if(NX_R14_FALLBACK)return [];const r=nxR14Registro(),t=nxPortadasTengo();return NX_R14_RECOMPENSAS.filter(o=>o.tipo==='cofre'||o.tipo==='altar'||r[o.id]!==1).map(({id,tipo,p})=>({id,tipo,p,tomada:r[id]===1})).concat(NX_PORTADAS.filter(o=>o.p&&!t[o.id]&&nxPortadaVisible(o)).map(o=>({id:'r14_por_'+o.id,tipo:'portada',a:o.a,p:[o.p]})))}
function nxR14Cobrar(id,m){
 if(id.startsWith('r14_por_'))return nxPortadaTomar(id,m);
 const ack=(ok,txt='',retirar=ok)=>NX_CIUD_SESSION?.send({tipo:'recompensa_r14',id,ok,retirar,txt,cofres_r14:nxR14Cofres()});
 if(!NX_CIUD_SESSION||!S||NX_R14_FALLBACK||S!==NX_R14_PARTIDA||SLOT!==NX_R14_SLOT||EDITOR||!nxSocialHabilitado()||NX_SOCIAL_ACCESO?.auth?.currentUser?.uid!==nxSocialId()||NX_CIUD_RETORNO||NX_CIUD_CARGA||NX_CIUD_PAUSA||NX_CIUD_PORTAL||NX_CIUD_AR_PARTIDA||NX_CIUD_DIALOGO||NX_CIUD_CHAT){ack(false);return false}
 const o=NX_R14_RECOMPENSAS.find(x=>x.id===id),p=m?.pos;
 if(!o||!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)||!o.p.some(q=>Math.hypot(q[0]-p[0],q[2]-p[2])<=1.8&&Math.abs(q[1]-p[1])<=.85)){ack(false);return false}
 const r=nxR14Registro();if(r[id]===1){ack(false,'',true);return false}
 const anterior=S.distrito_r14,mon=S.monedas,u=S.u;const n=Number(mon||0);
 if(!Number.isSafeInteger(n)||n<0||n>Number.MAX_SAFE_INTEGER-o.v){ack(false);return false}
 const bono=o.tipo==='altar'&&NX_ALTARES.every(a=>a.id===id||r[a.id]===1)?15:0;      // v496 · los 6 altares
 S.distrito_r14={...r,[id]:1};S.monedas=n+o.v+bono;
 // Mismo formato y clave de guardado. Escritura sincrónica única; si falla, no se confirma el premio.
 try{S.u=Date.now();const slots=leerSlots();slots[SLOT]=S;localStorage.setItem(SLOTS_KEY,JSON.stringify(slots))}
 catch(e){if(anterior===undefined)delete S.distrito_r14;else S.distrito_r14=anterior;S.monedas=mon;S.u=u;ack(false,'No se pudo guardar. Intenta de nuevo.');return false}
 try{if(!window.CHH_STEAM)nubeSlot(SLOT,S)}catch(e){}
 if(o.tipo==='altar'){const na=nxAltaresEncendidos();try{window.nxActContar?.('altares',na)}catch(e){}ack(true,bono?`🔥 ¡Encendiste los ${NX_ALTARES.length} Altares de los Monjes! +${o.v+bono} monedas · Título: Peregrino del Distrito`:`🔥 Altar de los Monjes encendido (${na}/${NX_ALTARES.length}) · +${o.v} monedas`)}
 else ack(true,(o.tipo==='cofre'?'¡Cofre secreto! ':o.tipo==='roja'?'¡Moneda roja! ':'')+'+'+o.v+' monedas');
 try{const h=$('hMon');if(h)h.innerHTML='<i class="mn"></i> '+(S.monedas||0);nxSocialHud();if(!MUTE){if(o.tipo==='cofre'||o.tipo==='altar')sonMonedas();else {const k=o.tipo==='roja'?'moneda_roja':'moneda';window._sonMon=window._sonMon||{};const a=(_sonMon[k]||(_sonMon[k]=new Audio('assets/nexotlan/sonidos/'+k+'.mp3'))).cloneNode();a.volume=.65;a.play().catch(()=>sonMonedas())}}}catch(e){}return true;
}

// v489 · Recoger una portada escondida: se guarda en S.distrito_act.portadas y se muestra en grande.
function nxPortadaTomar(id,m){
 const ack=(ok,txt='',retirar=ok)=>NX_CIUD_SESSION?.send({tipo:'recompensa_r14',id,ok,retirar,txt,cofres_r14:nxR14Cofres()});
 if(!NX_CIUD_SESSION||!S||NX_R14_FALLBACK||S!==NX_R14_PARTIDA||SLOT!==NX_R14_SLOT||EDITOR||!nxSocialHabilitado()||NX_SOCIAL_ACCESO?.auth?.currentUser?.uid!==nxSocialId()||NX_CIUD_RETORNO||NX_CIUD_CARGA||NX_CIUD_PAUSA||NX_CIUD_PORTAL||NX_CIUD_AR_PARTIDA||NX_CIUD_DIALOGO||NX_CIUD_CHAT){ack(false);return false}
 const o=NX_PORTADAS.find(x=>'r14_por_'+x.id===id),p=m?.pos;
 if(!o||!o.p||!nxPortadaVisible(o)||!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)||Math.hypot(o.p[0]-p[0],o.p[2]-p[2])>1.8||Math.abs(o.p[1]-p[1])>.85){ack(false);return false}
 if(nxPortadasTengo()[o.id]){ack(false,'',true);return false}
 const ant=S.distrito_act,u=S.u;
 try{const e=JSON.parse(JSON.stringify(S.distrito_act&&typeof S.distrito_act==='object'?S.distrito_act:{}));e.portadas=e.portadas&&typeof e.portadas==='object'?e.portadas:{};e.portadas[o.id]=Date.now();
  e.cont=e.cont&&typeof e.cont==='object'?e.cont:{};e.cont.portadas=Object.keys(e.portadas).length;S.distrito_act=e;S.u=Date.now();const slots=leerSlots();slots[SLOT]=S;localStorage.setItem(SLOTS_KEY,JSON.stringify(slots))}
 catch(err){if(ant===undefined)delete S.distrito_act;else S.distrito_act=ant;S.u=u;ack(false,'No se pudo guardar. Intenta de nuevo.');return false}
 try{if(!window.CHH_STEAM)nubeSlot(SLOT,S)}catch(e){}
 ack(true,'');nxPortadaAviso(o.id);return true;
}
// Aviso grande de portada nueva (también lo usan las portadas de premio de las actividades)
function nxPortadaAviso(pid,sub){
 const o=NX_PORTADAS.find(x=>x.id===pid);if(!o)return;
 const st=document.getElementById('stage')||document.body;document.getElementById('nxPortadaAviso')?.remove();
 if(!document.getElementById('nxPortadaEstilo')){const c=document.createElement('style');c.id='nxPortadaEstilo';c.textContent=`
#nxPortadaAviso{position:absolute;inset:0;z-index:260;display:grid;place-items:center;background:radial-gradient(circle at 50% 45%,rgba(60,40,14,.82),rgba(4,6,18,.95) 62%);animation:npaIn .3s ease-out both;cursor:pointer;overflow:hidden;font-family:Rajdhani,Arial,sans-serif}
#nxPortadaAviso.sale{animation:npaOut .35s ease-in both}
#nxPortadaAviso .npa-c{position:relative;display:grid;justify-items:center;gap:calc(1.4 * var(--uh,1vh))}
#nxPortadaAviso .npa-k{font:900 calc(1.5 * var(--uh,1vh) + 8px) Orbitron,Arial,sans-serif;letter-spacing:.18em;color:#ffd166;text-shadow:0 0 18px rgba(255,180,60,.7);animation:npaTit .6s .15s cubic-bezier(.2,1.5,.4,1) both}
#nxPortadaAviso .npa-f{position:relative;height:calc(56 * var(--uh,1vh));aspect-ratio:2/3;display:grid;place-items:center}
#nxPortadaAviso .npa-f::before{content:'';position:absolute;inset:-28%;background:repeating-conic-gradient(rgba(255,209,102,.22) 0 6deg,transparent 6deg 20deg);-webkit-mask-image:radial-gradient(circle,#000 20%,transparent 66%);mask-image:radial-gradient(circle,#000 20%,transparent 66%);animation:npaGira 14s linear infinite}
#nxPortadaAviso img{position:relative;max-height:100%;max-width:100%;border-radius:6px;box-shadow:0 0 0 3px #ffd166,0 0 40px rgba(255,190,80,.7),0 18px 40px rgba(0,0,0,.7);animation:npaCarta 1.1s cubic-bezier(.2,1.2,.3,1) both}
#nxPortadaAviso .npa-b{position:absolute;inset:0;border-radius:6px;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.55) 50%,transparent 65%);background-size:250% 100%;animation:npaBrillo 2.2s .9s ease-in-out infinite;pointer-events:none}
#nxPortadaAviso .npa-t{font:700 calc(1.6 * var(--uh,1vh) + 10px) Rajdhani,Arial,sans-serif;color:#fff2cf;text-align:center;max-width:80vw}
#nxPortadaAviso .npa-s{font:700 calc(.8 * var(--uh,1vh) + 8px) Orbitron,Arial,sans-serif;letter-spacing:.12em;color:#9ad7ff}
@keyframes npaIn{from{opacity:0}}@keyframes npaOut{to{opacity:0}}@keyframes npaGira{to{rotate:360deg}}
@keyframes npaCarta{0%{transform:perspective(900px) rotateY(540deg) scale(.3);opacity:0}60%{opacity:1}100%{transform:none}}
@keyframes npaTit{from{transform:scale(1.8);opacity:0}}@keyframes npaBrillo{0%{background-position:120% 0}60%,100%{background-position:-120% 0}}`;document.head.appendChild(c)}
 const t=nxPortadasTengo(),n=NX_PORTADAS.filter(x=>t[x.id]).length;
 const ov=document.createElement('div');ov.id='nxPortadaAviso';ov.innerHTML=`<div class="npa-c"><div class="npa-k">${sub==='PREMIO'?'¡PORTADA GANADA!':'¡PORTADA ENCONTRADA!'}</div><div class="npa-f"><img alt=""><i class="npa-b"></i></div><div class="npa-t"></div><div class="npa-s"></div></div>`;
 ov.querySelector('img').src='social/portadas/'+o.id+'.webp';ov.querySelector('.npa-t').textContent=o.t;ov.querySelector('.npa-s').textContent=(sub==='PREMIO'&&o.r?'LOGRO: '+o.r[2]+' · ':'')+`GALERÍA DEL ARCHIVO · ${n}/${NX_PORTADAS.length}`;
 st.appendChild(ov);
 try{if(!MUTE){const A=window._npaCtx||(window._npaCtx=new (window.AudioContext||window.webkitAudioContext)());const t0=A.currentTime;[523.25,659.25,783.99,1046.5,1318.5].forEach((f,i)=>{const os=A.createOscillator(),g=A.createGain();os.type='sine';os.frequency.value=f;g.gain.setValueAtTime(0,t0+i*.08);g.gain.linearRampToValueAtTime(.16,t0+i*.08+.01);g.gain.exponentialRampToValueAtTime(.0001,t0+i*.08+1.2);os.connect(g).connect(A.destination);os.start(t0+i*.08);os.stop(t0+i*.08+1.3)})}}catch(e){}
 let fin=false;const cerrar=()=>{if(fin)return;fin=true;ov.classList.add('sale');setTimeout(()=>ov.remove(),360)};ov.addEventListener('pointerdown',cerrar);setTimeout(cerrar,4200);
}
window.nxPortadaAviso=nxPortadaAviso;
function nxSocialRopa(){try{return ropaJSON()||null}catch(e){console.warn("Distrito: ropa no disponible",e);return null}}
async function nxSocialAbrir(pos=null){setTimeout(()=>{try{nxSocialPrecalentar()}catch(e){}},12000);
 if(!Array.isArray(pos))pos=null;
 if(S&&!NX_SOCIAL_AUTORIZANDO&&!nxSocialHabilitado()){toast(nxSocialIdValida()?'🔒 Distrito Convergente: tu ID aún no tiene acceso.':'🔒 Distrito Convergente: inicia sesión con tu ID oficial y tu PIN en Mi Perfil para entrar.');return}
 if(!S||!nxSocialHabilitado()||NX_SOCIAL_AUTORIZANDO)return;
 NX_SOCIAL_AUTORIZANDO=true;const id=nxSocialId(),btn=document.getElementById('mnCiudadela');if(btn)btn.disabled=true;
 let acceso;
 try{try{window.nxPaso?.('__pre');nxSocialPrecargarVoces()}catch(e){};acceso=await NXSocial.authorize(id);
  if(!nxSocialHabilitado()||nxSocialId()!==id||!document.getElementById('sMenu')?.classList.contains('on')){await acceso.app.delete().catch(()=>{});return}
 }catch(e){toast('🔒 Distrito Convergente: '+String(e?.message||e).slice(0,130));return}finally{NX_SOCIAL_AUTORIZANDO=false;if(btn)btn.disabled=false}
 nxSocialCerrar(true);NX_SOCIAL_ACCESO=acceso;nxActCargar().catch(()=>{});NX_R14_PARTIDA=S;NX_R14_SLOT=SLOT;if(!pos){NX_CIUD_METRICAS=[];NX_CIUD_TRANSICIONES=[];}NX_CIUD_PAUSA_T=-Infinity;try{window.nxPaso?.("__pre");nxSocialPrecargarVoces()}catch(e){};musica("assets/nexotlan/musica/atrio.mp3");nxSocialInicioCarga('inicio');irA('sSocial');nxSocialMostrarCarga();nxSocialCederControl();
 const f=document.getElementById('nxSocialFrame'),m=document.getElementById('nxSocialMetrica');m.textContent='Cargando…';
 NX_CIUD_SESSION=NXSocial.open({frame:f,acceso,perfil:{nombre:String(S.nombre||(esHeroina()?'Heroína':'Héroe')).slice(0,18),modelo:esHeroina()?'heroina':'heroe',monedas:S.monedas||0,dia:(S.dia||0)+1,dia_nombre:diaNombre(S.dia),avatar:avatarPerfil()?new URL(avatarPerfil(),location.href).href:'',titulo:nxActTitulo(),pos,ropa:nxSocialRopa(),recompensas_r14:nxR14Escena(),sitios:nxSitiosEscena(),cerrados:nxDistCerrados(),cofres_r14:nxR14Cofres()},onSalir:()=>{nxSocialCerrar(true);abrirMenu()},onServicio:nxSocialServicio,onArena:nxSocialPartidaArena,onArenaCancelar:nxSocialCancelarArena,onEscenaLista:m=>{nxSocialOpciones();if(NX_CIUD_CARGA&&m.fase===NX_CIUD_CARGA.fase)nxSocialTerminarCarga(true)},onSuspendido:()=>{NX_CIUD_SUSPENDIDO=true},onError:m=>nxSocialErrorCarga(m.mensaje||'Error de carga'),onPausa:nxSocialTogglePausa,onPausaEstado:nxSocialPausaEstado,onVoz:nxSocialVoz,onChatSelector:on=>{NX_CIUD_CHAT=on},onPortal:m=>{NX_CIUD_PORTAL=m.on===true},onPaso:s=>{try{window.nxPaso?.(s)}catch(e){}},onAgua:nxSocialAgua,onDescansar:nxSocialDescansar,onVozHeroe:on=>{try{vozMusica(on)}catch(e){}},onExportar:nxSocialDescargarMetricas,onMetricas:v=>{if(![v.fps,v.ms,v.draw,v.remotos].every(Number.isFinite))return;nxSocialVeloSeguro();m.textContent=`${Math.round(v.fps)} FPS · ${v.ms.toFixed(1)} ms · ${Math.round(v.draw)} llamadas · ${v.remotos} jugadores`;NX_CIUD_METRICAS.push({t:new Date().toISOString(),fps:v.fps,ms:v.ms,draw:v.draw,remotos:v.remotos,conectados:Number.isFinite(v.conectados)?v.conectados:null,x:Number.isFinite(v.x)?v.x:null,y:Number.isFinite(v.y)?v.y:null,z:Number.isFinite(v.z)?v.z:null,interior:typeof v.interior==='string'?v.interior:'',anim:typeof v.anim==='string'?v.anim:'',carrera:v.carrera===true,cam_y:Number.isFinite(v.cam_y)?v.cam_y:null,efectos:Number.isFinite(v.efectos)?v.efectos:null,max_frame_ms:v.max_frame_ms,frames_lentos:v.frames_lentos,pasos:v.pasos,npc_activos:v.npc_activos,cpu_max_us:v.cpu_max_us||null,motor_process_ms:v.motor_process_ms??null,motor_physics_ms:v.motor_physics_ms??null,red:v.red||null,calidad:v.calidad||null});if(NX_CIUD_METRICAS.length>3600)NX_CIUD_METRICAS.shift();if(NX_CIUD_PAUSA&&MP?.tab==='op')nxSocialDatos()}});
 f.src='social/index-r21b.html?v=506r21b';nxSocialCrearPausa();
}
let NX_CIUD_RETORNO=null,NX_CIUD_VOLVER_ORIGINAL=null,NX_CIUD_SERVICIO=null,NX_CIUD_SUSPENDIDO=false,NX_CIUD_CARGA=null;
const nxSocialEspera=ms=>new Promise(r=>setTimeout(r,ms));
// v476 · Red de seguridad: si la escena ya está corriendo y no hay ninguna carga activa, la cortina negra no puede quedarse.
function nxSocialVeloSeguro(){if(NX_CIUD_CARGA)return;const v=document.getElementById('nxCiudadVelo');if(v&&v.style.display!=='none'){v.style.display='none';v.style.opacity='0';v.style.pointerEvents='none'}}
function nxSocialVelo(){
 let v=document.getElementById('nxCiudadVelo');if(v)return v;
 v=document.createElement('div');v.id='nxCiudadVelo';v.setAttribute('aria-hidden','true');v.style.cssText='position:absolute;inset:0;z-index:189;background:#000;opacity:0;display:none;pointer-events:none;transition:opacity .32s ease';v.innerHTML='<b class="nx-velo-tx">CARGANDO<i></i></b>';document.getElementById('stage').appendChild(v);
 if(!document.getElementById('nxVeloEstilo')){const st=document.createElement('style');st.id='nxVeloEstilo';st.textContent='#nxCiudadVelo .nx-velo-tx{display:none;position:absolute;right:calc(4 * var(--uw,1vw));bottom:calc(5 * var(--uh,1vh));font:700 clamp(11px,calc(2.2 * var(--uh,1vh)),16px) Orbitron,monospace;letter-spacing:.22em;color:#ffd166}#nxCiudadVelo.ligera .nx-velo-tx{display:block}#nxCiudadVelo .nx-velo-tx i{display:inline-block;width:1.4em;text-align:left}#nxCiudadVelo .nx-velo-tx i::after{content:"";animation:nxVeloPts 1.2s steps(4) infinite}@keyframes nxVeloPts{0%{content:""}25%{content:"."}50%{content:".."}75%{content:"..."}}';document.head.appendChild(st)}
 return v;
}
function nxSocialInicioCarga(fase){
 nxSocialCancelarCarga();if(fase==='servicio')nxSocialAguaParar();const v=nxSocialVelo();v.style.transition='none';v.style.display='block';v.style.opacity='1';v.style.pointerEvents='auto';void v.offsetWidth;
 const c={fase,inicio:performance.now(),terminando:false,etapa:'inicio',timer:null};NX_CIUD_CARGA=c;c.timer=setTimeout(()=>{if(NX_CIUD_CARGA===c)nxSocialErrorCarga('La escena no terminó de preparar: '+c.etapa+' (v471)')},fase==='inicio'?180000:fase==='retorno'?90000:120000);return c;
}
// R18b: source-checked diagnostic stages from the current authorized iframe.
window.addEventListener('message',e=>{const c=NX_CIUD_CARGA;const f=document.getElementById('nxSocialFrame');const m=e.data?.m;if(!c||c.terminando||!NX_CIUD_SESSION||!f||e.source!==f.contentWindow||e.origin!==location.origin||e.data?.nxSocial!==1||e.data?.dir!=='frame'||m?.tipo!=='carga_fase'||m.fase!==c.fase)return;const fases=['modelos y voces','motor y PCK','vestuario','recursos de escena','vista inicial'];if(fases.includes(m.etapa)){c.etapa=m.etapa;const l=document.getElementById('nxSocialMetrica');if(l)l.textContent='Cargando · '+m.etapa;}});
// v479 · Las actividades del Distrito (Academia, Taberna, Taller) entran y salen con un fundido ligero: sin consejo ni
// "TOCA PARA CONTINUAR" (la escena sigue cargada, no hay nada que esperar).
function nxSocialCargaLigera(c){if(!c)return;c.ligera=true;const v=nxSocialVelo();v.classList.add('ligera');}
function nxSocialMostrarCarga(){if(NX_CIUD_CARGA?.ligera)return;try{mostrarCarga(500)}catch(e){console.warn('Ciudadela: carga oficial no disponible',e)}}
function nxSocialCancelarCarga(){
 if(NX_CIUD_CARGA)clearTimeout(NX_CIUD_CARGA.timer);NX_CIUD_CARGA=null;const v=document.getElementById('nxCiudadVelo');if(v){v.style.display='none';v.style.pointerEvents='none';v.style.opacity='0';v.classList.remove('ligera')}
}
function nxSocialErrorCarga(msg){if(!NX_CIUD_CARGA)return;if(NX_CIUD_CARGA.fase==='inicio')msg=String(msg)+' · Reintenta la v471.';if(NX_CIUD_CARGA.fase==='arena'&&NX_CIUD_AR_PARTIDA){const a=NX_CIUD_AR_PARTIDA;a.ctx.abort(String(msg));if(NX_CIUD_AR_PARTIDA===a)nxSocialCancelarArena(msg);return;}NX_CIUD_TRANSICIONES.push({fase:NX_CIUD_CARGA.fase,ms_total:performance.now()-NX_CIUD_CARGA.inicio,error:String(msg)});nxSocialCerrar(true);try{quitarCarga(true)}catch(e){};abrirMenu();toast('⚠ Distrito Convergente: '+String(msg).slice(0,150))}
async function nxSocialTerminarCarga(revelar){
 const c=NX_CIUD_CARGA;if(!c||c.terminando)return;c.terminando=true;clearTimeout(c.timer);c.preparacion=performance.now()-c.inicio;
 if(!c.ligera){try{quitarCarga();await esperaCarga()}catch(e){};await nxSocialEspera(460)}else await nxSocialEspera(120);if(NX_CIUD_CARGA!==c)return;
 const v=nxSocialVelo();v.style.transition='opacity .32s ease';v.style.opacity='0';await nxSocialEspera(350);if(NX_CIUD_CARGA!==c)return;
 NX_CIUD_TRANSICIONES.push({fase:c.fase,ms_preparacion:c.preparacion,ms_total:performance.now()-c.inicio,fecha:new Date().toISOString()});nxSocialCancelarCarga();if(revelar){NX_CIUD_SESSION?.send({tipo:'visual_revelada'});nxSocialFocus();}
}
function nxSocialRegreso(){
 if(!NX_CIUD_RETORNO||!NX_CIUD_SESSION)return;
 window.nxAcademiaCerrar?.();window.nxActCerrar?.();
 const orig=NX_CIUD_VOLVER_ORIGINAL;NX_CIUD_VOLVER_ORIGINAL=null;if(orig)window.volver=orig;
 const ligera=['academia','taberna','atelier','archivo_verde','posada','forja','arcade_koatl','arcade_mostro','arcade_dragon'].includes(NX_CIUD_SERVICIO);
 NX_CIUD_RETORNO=null;NX_CIUD_SERVICIO=null;NX_CIUD_SUSPENDIDO=false;const cr=nxSocialInicioCarga('retorno');if(ligera)nxSocialCargaLigera(cr);musica('assets/nexotlan/musica/atrio.mp3');irA('sSocial');nxSocialMostrarCarga();nxSocialCederControl();VOLVER='sSocial';
 NX_CIUD_SESSION.send({tipo:'servicio_resume',modelo:esHeroina()?'heroina':'heroe',nombre:String(S.nombre||(esHeroina()?'Heroína':'Héroe')).slice(0,18),monedas:S.monedas||0,dia:(S.dia||0)+1,dia_nombre:diaNombre(S.dia),avatar:avatarPerfil()?new URL(avatarPerfil(),location.href).href:'',titulo:nxActTitulo(),ropa:nxSocialRopa()});
}
async function nxSocialServicio(id,m={}){
 if(id.startsWith('r14_')){nxR14Cobrar(id,m);return}
 if(id.startsWith('sit_')){await nxSitioDistrito(id,m);return}
 if(!NX_CIUD_SESSION||!S||NX_CIUD_RETORNO||NX_CIUD_CARGA)return;
 if(nxDistCandado(id))return;      // v492 · establecimiento aún cerrado en la Aventura
 if(NX_ARCADE_REQ[id]&&!nxArcadeAbierta(id)){toast('🔒 '+(NX_ARCADE_INFO[id]?.nombre||'Arcade')+' · '+nxArcadeRequisito(id));return;}
 if(id==='academia'){await nxAcademiaServicio(m);return;}
 if(id==='taberna'||id==='atelier'||id==='archivo_verde'||id==='posada'||id==='forja'||id==='arcade_koatl'||id==='arcade_mostro'||id==='arcade_dragon'){await nxActServicio(id,m);return;}
 if(id==='sitho'||id==='modista'){
  const p=PTS.find(id==='sitho'?esComerciante:esModista),l=p?lugarDe(p):{ok:false,txt:'No disponible'};
  if(!l.ok){toast('🔒 '+l.txt);return}
  if(!Array.isArray(m.pos)||m.pos.length!==3||!m.pos.every(Number.isFinite)){toast('No se pudo guardar la posición');return}
  NX_CIUD_RETORNO=m.pos.slice();NX_CIUD_SERVICIO=id;NX_CIUD_SUSPENDIDO=false;
  if(!NX_CIUD_VOLVER_ORIGINAL){NX_CIUD_VOLVER_ORIGINAL=window.volver;window.volver=function(){if(NX_CIUD_RETORNO){nxSocialRegreso();return}return NX_CIUD_VOLVER_ORIGINAL?.apply(this,arguments)}}
  const c=nxSocialInicioCarga('servicio');nxSocialMostrarCarga();NX_CIUD_SESSION.send({tipo:'servicio_suspend'});
  const limite=Date.now()+1200;while(!NX_CIUD_SUSPENDIDO&&Date.now()<limite&&NX_CIUD_CARGA===c)await nxSocialEspera(25);
  if(NX_CIUD_CARGA!==c)return;
  nxSocialRestaurarControl();VOLVER='sSocial';
  try{
   if(id==='sitho')await abrirTienda(p);else {window._modistaRuta=null;await abrirModista(p);if(!MODV.abierto){nxSocialRegreso();return}}
   if(NX_CIUD_CARGA!==c)return;
   // irA requests the end of the official loading screen. Black remains until UI is ready.
   if(id==='modista'){const fin=Date.now()+20000;while(MODV.abierto&&!MODV.listo&&Date.now()<fin&&NX_CIUD_CARGA===c)await nxSocialEspera(50);if(!MODV.abierto||NX_CIUD_CARGA!==c)return}
   nxSocialTerminarCarga(false);
  }catch(e){console.error(e);if(NX_CIUD_RETORNO)nxSocialRegreso()}
  return;
 }

}
function nxSocialDescargarMetricas(){
 const data={version:NX_R14_FALLBACK?'v447-r12-recuperacion':'v506-r21b',navegador:navigator.userAgent,fecha:new Date().toISOString(),muestras:NX_CIUD_METRICAS,transiciones:NX_CIUD_TRANSICIONES};const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='nexotlan_rendimiento_beta.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
addEventListener('pagehide',()=>nxSocialCerrar(true));

let NX_CIUD_CHAT=false,NX_CIUD_PAUSA=false,NX_CIUD_DIALOGO=false,NX_CIUD_PAD=[],NX_CIUD_DIR=0,NX_CIUD_REP=0,NX_CIUD_PAUSA_T=-Infinity;
// Adaptador del menú mPausa original para el Distrito. No crea un segundo menú.
let NX_PAUSA_INSTALADA=false,NX_PAUSA_ANT_MP=null,NX_PAUSA_POS=null,NX_PAUSA_TAB='mapa',NX_PAUSA_USANDO=false;
function nxSocialTogglePausa(){const t=performance.now();if(!NX_CIUD_SESSION||NX_CIUD_AR_PARTIDA||NX_CIUD_PORTAL||NX_CIUD_DIALOGO||NX_CIUD_CARGA||NX_CIUD_RETORNO||t-NX_CIUD_PAUSA_T<350)return;NX_CIUD_PAUSA_T=t;nxSocialPausa(!NX_CIUD_PAUSA)}
function nxSocialFocus(){const f=document.getElementById('nxSocialFrame');try{f.focus();f.contentWindow.focus();f.contentWindow.NXSocialFocus?.()}catch(e){}}
function nxSocialSon(k){try{window.nxUiSon?.(k)}catch(e){}}
function nxSocialVib(ms=35,f=.25){try{if(!window.NX_OPC||NX_OPC.vib)window.GP?.vibrar?.(ms,f)}catch(e){}}
function nxSocialOpciones(){if(!NX_CIUD_SESSION)return;NX_CIUD_SESSION.send({tipo:'camara',zoom:OPC.cam});NX_CIUD_SESSION.send({tipo:'texto',escala:OPC.txt});}
function nxSocialHud(){NX_CIUD_SESSION?.send({tipo:'hud',nombre:String(S.nombre||(esHeroina()?'Heroína':'Héroe')).slice(0,18),monedas:S.monedas||0,dia:(S.dia||0)+1,dia_nombre:diaNombre(S.dia),avatar:avatarPerfil()?new URL(avatarPerfil(),location.href).href:'',titulo:nxActTitulo()})}
function nxSocialPausaEstado(m){if(!NX_CIUD_PAUSA||![m.x,m.y,m.z,m.rot].every(Number.isFinite))return;NX_PAUSA_POS={x:m.x,y:m.y,z:m.z,rot:m.rot};if(MP?.tab==='mapa')nxSocialDibujarMapa()}
function nxSocialCrearPausa(){
 if(NX_PAUSA_INSTALADA)return;NX_PAUSA_INSTALADA=true;
 const origPintar=pintarPausa,origCerrar=cerrarPausa,origOpc=aplicarOpc,origConstructor=abrirConstructorBj;
 const origBa=$('mpBa').onclick,origVo=$('mpVo').onclick;
 window.pintarPausa=function(){return NX_CIUD_PAUSA?nxSocialPintarPausa():origPintar.apply(this,arguments)};
 window.cerrarPausa=function(){return NX_CIUD_PAUSA?nxSocialPausa(false):origCerrar.apply(this,arguments)};
 window.aplicarOpc=function(){const r=origOpc.apply(this,arguments);nxSocialOpciones();return r};
 $('mpRe').onclick=()=>cerrarPausa();
 $('mpBa').onclick=()=>NX_CIUD_PAUSA?abrirBarajas('sSocial'):origBa?.();
 $('mpVo').onclick=async()=>{if(!NX_CIUD_PAUSA)return origVo?.();const r=await mensaje('⮌ VOLVER A AVENTURA','¿Salir del Distrito Convergente?',[['SÍ, VOLVER','gold'],['CANCELAR','sec']]);if(r===0){nxSocialCerrar(true);abrirMenu()}else try{if(window.GP&&GP.activo())GP.enfocar($('mpVo'))}catch(e){}};
 window.abrirConstructorBj=function(){
  if(!NX_CIUD_PAUSA||BJ.ctx!=='sSocial'||!NX_CIUD_SESSION)return origConstructor.apply(this,arguments);
  cerrarModal('mBarajas');cerrarModal('mPausa');NX_CIUD_RETORNO={constructor:true};NX_CIUD_SERVICIO='baraja';nxSocialRestaurarControl();
  NX_CIUD_VOLVER_ORIGINAL=window.volver;window.volver=function(){if(NX_CIUD_RETORNO?.constructor!==true)return NX_CIUD_VOLVER_ORIGINAL?.apply(this,arguments);const orig=NX_CIUD_VOLVER_ORIGINAL;window.volver=orig;NX_CIUD_VOLVER_ORIGINAL=null;NX_CIUD_RETORNO=null;NX_CIUD_SERVICIO=null;irA('sSocial');nxSocialCederControl();VOLVER='sSocial';$('mPausa').classList.add('on');nxSocialHud();nxSocialPintarPausa();};
  VOLVER='sSocial';BJ.volver=true;abrirMazo();
 };
 const style=document.createElement('style');style.textContent=`#mPausa.nx-social-pausa .mp-map{inset:5px 15px 42px 15px;display:grid;grid-template-columns:minmax(0,1fr) minmax(125px,27%);gap:10px}#mPausa.nx-social-pausa .mp-map canvas{min-width:0;min-height:0}#mPausa .nx-map-nombres{overflow:auto;align-self:stretch;display:flex;flex-direction:column;justify-content:center;gap:5px;padding:4px 0}#mPausa .nx-map-nombre{font:700 clamp(11px,1.25vw,17px) Rajdhani,system-ui,sans-serif;line-height:1.12;color:#eef2ff;display:flex;align-items:center;gap:5px}#mPausa .nx-map-nombre b{font:700 10px Orbitron,monospace;color:#0b1431;background:#ffd166;min-width:19px;height:19px;display:grid;place-items:center;border-radius:50%}#mPausa .nx-map-nombre span{min-width:0}#mPausa.nx-social-pausa .mp-ley{flex-wrap:wrap}#mPausa.nx-social-pausa .mp-ph em{white-space:normal}#mPausa .nx-qa{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}#mPausa .nx-qa .mp-op{margin:0;width:auto;height:auto;min-height:34px;padding:6px 18px}#mPausa .nx-qa .mp-op b{font-size:11px}:root.h520 #mPausa.nx-social-pausa .mp-map{inset:4px 10px 34px 10px;grid-template-columns:minmax(0,1fr) 125px;gap:5px}:root.h520 #mPausa .nx-map-nombres{justify-content:flex-start;gap:3px}:root.h520 #mPausa .nx-map-nombre{font-size:11px}:root.h520 #mPausa .nx-map-nombre b{min-width:15px;height:15px;font-size:8px}`;document.head.appendChild(style);
 addEventListener('resize',()=>{if(NX_CIUD_PAUSA&&MP?.tab==='mapa')requestAnimationFrame(nxSocialDibujarMapa)});
}
function nxSocialPausa(on,silent=false){
 const el=$('mPausa');if(!el)return;
 if(on){if(!NX_CIUD_SESSION||NX_CIUD_PAUSA)return;nxSocialCrearPausa();NX_PAUSA_ANT_MP=MP;NX_CIUD_PAUSA=true;const p=NX_CIUD_METRICAS.at(-1);NX_PAUSA_POS=p&&[p.x,p.y,p.z].every(Number.isFinite)?{x:p.x,y:p.y,z:p.z,rot:null}:null;MP={tab:NX_PAUSA_TAB};NX_CIUD_SESSION.send({tipo:'pausa_ui',on:true});el.classList.add('on','nx-social-pausa');$('mpT').textContent='DISTRITO CONVERGENTE';$('mpVo').querySelector('b').textContent='VOLVER AL MENÚ';nxSocialPintarPausa();try{document.activeElement?.blur();window.focus();if(window.GP&&GP.activo())setTimeout(()=>{if(NX_CIUD_PAUSA&&el.classList.contains('on'))GP.enfocar($('mpRe'))},60);else $('mpRe').focus()}catch(e){}nxSocialSon('abrir');nxSocialVib();return}
 if(!NX_CIUD_PAUSA)return;NX_PAUSA_TAB=MP?.tab||'mapa';NX_CIUD_PAUSA=false;NX_PAUSA_POS=null;MP=NX_PAUSA_ANT_MP;NX_PAUSA_ANT_MP=null;el.classList.remove('on','nx-social-pausa');$('mpVo').querySelector('b').textContent='VOLVER AL MAPA';$('mpPc').hidden=false;$('mpPc').style.display='';
 if(!silent){NX_CIUD_SESSION?.send({tipo:'pausa_ui',on:false});nxSocialFocus();nxSocialSon('atras')}
}
function nxSocialPintarPausa(){
 if(!NX_CIUD_PAUSA||!MP||!S)return;const mo=Object.keys(S.objetos||{}).filter(k=>S.objetos[k]>0);
 $('mpPc').classList.remove('oro');$('mpPc').hidden=true;$('mpPc').style.display='none';$('mpPcS').textContent='';$('mpMon').innerHTML='<i class="mn"></i> '+(S.monedas||0);$('mpMoN').textContent=mo.reduce((a,k)=>a+S.objetos[k],0)||'';
 let gp=false;try{gp=!!(window.GP&&GP.activo())}catch(e){}$('mpReK').textContent=gp?'START':'ESC';
 document.querySelectorAll('#mPausa [data-mp]').forEach(b=>b.classList.toggle('on',b.dataset.mp===MP.tab));
 const TAG={mapa:['MAPA DEL DISTRITO','Seis alturas · Norte fijo'],prog:['PROGRESO','Tu avance en Nexotlan'],mochila:['MOCHILA',mo.length+' tipo'+(mo.length===1?'':'s')+' de objeto'],op:['OPCIONES','se guardan en este dispositivo']}[MP.tab];$('mpTag').textContent=TAG[0];$('mpSub').textContent=TAG[1];const cu=$('mpCu');cu.scrollTop=0;
 if(MP.tab==='mapa'){
  cu.innerHTML='<div class="mp-map"><canvas id="mpCv" aria-label="Mapa de Distrito Convergente"></canvas><div class="nx-map-nombres">'+NX_DISTRITO_MAP.sitios.map((s,i)=>`<div class="nx-map-nombre"><b>${i+1}</b><span>${esc(s.nombre)}</span></div>`).join('')+'</div></div><div class="mp-ley"><span><i style="color:#f5a623">▲</i>TÚ</span><span><i style="color:#36d6ff">◎</i>PORTALES</span><span><i style="color:#a49ac4">━</i>ESCALERAS</span><span><i style="color:#00ff9d">⬢</i>SALIDA</span></div>';requestAnimationFrame(nxSocialDibujarMapa);
 }else if(MP.tab==='prog'){
  // El Distrito es social, no una ruta con cartas/cofres ni recompensa al 100%.
  cu.innerHTML='<div id="nxActProg"></div><div class="mp-sub">TODAS LAS RUTAS</div><div class="mp-rutas" id="mpRutas"></div>';pintarRutasPausa();nxActCargar().then(()=>{if(NX_CIUD_PAUSA&&MP?.tab==='prog')window.nxActPintarProgreso?.($('nxActProg'))}).catch(()=>{});
 }else if(MP.tab==='mochila'){
  cu.innerHTML=mo.length?`<div class="mp-mo">${mo.map(k=>{const o=OBJ[k]||{nombre:k,icono:'🎁',descripcion:'',uso:'ninguno'},usa=o.uso&&!/^ninguno$/i.test(o.uso);return `<div class="mp-it"><span class="ico">${esc(o.icono||'🎁')}</span><b>${esc(o.nombre)}<em>×${S.objetos[k]}</em></b><small>${esc(o.descripcion)}${o.precio?' · El Dr. Sitho paga <i class="mn"></i> '+o.precio:''}</small>${usa?`<button class="mp-usar" data-usar="${esc(k)}">USAR</button>`:''}</div>`}).join('')}</div>`:'<div class="mp-vacio"><b>🎒</b>Tu mochila está vacía.<br>Explora las rutas: hay cofres y cartas tiradas.</div>';
  cu.querySelectorAll('[data-usar]').forEach(b=>b.onclick=async()=>{if(NX_PAUSA_USANDO)return;NX_PAUSA_USANDO=true;try{await usarObjeto(b.dataset.usar);if($('mCaja').classList.contains('on'))cerrarModal('mCaja');nxSocialHud();if(NX_CIUD_PAUSA&&MP?.tab==='mochila'){nxSocialPintarPausa();try{if(window.GP&&GP.activo())GP.enfocar($('mpCu').querySelector('button')||document.querySelector('#mPausa [data-mp=mochila]'))}catch(e){}}}finally{NX_PAUSA_USANDO=false}});
 }else{
  const rg=(k,ic,t)=>`<label class="mp-o"><span><i>${ic}</i>${t}</span><input type="range" data-op="${k}" min="0" max="1" step=".05" value="${OPC[k]}" style="--v:${OPC[k]*100}%"></label>`;
  const sg=(k,ic,t,L)=>`<div class="mp-o"><span><i>${ic}</i>${t}</span><span class="mp-seg">${L.map(([v,n])=>`<button data-op="${k}" data-v="${v}" class="${+OPC[k]===v?'on':''}">${n}</button>`).join('')}</span></div>`;
  cu.innerHTML=`<div class="mp-ops">${rg('mus','🎵','MÚSICA')}${rg('sfx','🔔','EFECTOS')}${sg('cam','🎥','CÁMARA',[[.8,'CERCA'],[1,'NORMAL'],[1.25,'LEJOS']])}${sg('txt','🔠','TEXTO DE DIÁLOGOS',[[.9,'CHICO'],[1,'NORMAL'],[1.2,'GRANDE']])}${sg('vib','📳','VIBRACIÓN',[[1,'SÍ'],[0,'NO']])}</div><div class="mp-sub">TESTEO · BETA</div><div id="nxCiudadDatos"></div><div class="nx-qa"><button class="mp-op" data-qa="export"><i class="mn-g"></i><b>EXPORTAR MÉTRICAS</b></button><button class="mp-op" data-qa="reset"><i class="mn-g"></i><b>REINICIAR POSICIÓN</b></button><button class="mp-op" data-qa="vib"><i class="mn-g"></i><b>PROBAR VIBRACIÓN</b></button></div>`;
  cu.querySelectorAll('input[data-op]').forEach(i=>i.oninput=()=>{OPC[i.dataset.op]=+i.value;i.style.setProperty('--v',(+i.value*100)+'%');guardarOpc();aplicarOpc()});
  cu.querySelectorAll('button[data-op]').forEach(b=>b.onclick=()=>{OPC[b.dataset.op]=+b.dataset.v;guardarOpc();aplicarOpc();b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))});
  cu.querySelectorAll('[data-qa]').forEach(b=>b.onclick=()=>{if(b.dataset.qa==='export')nxSocialDescargarMetricas();if(b.dataset.qa==='reset'){NX_CIUD_SESSION?.send({tipo:'reset'});nxSocialPausa(false)}if(b.dataset.qa==='vib')nxSocialVib(150,.55)});nxSocialDatos();
 }
}
function nxSocialDatos(){const v=NX_CIUD_METRICAS.at(-1),el=$('nxCiudadDatos');if(el)el.textContent=v?`${Math.round(v.fps)} FPS · ${v.ms.toFixed(1)} ms · pico ${Number(v.max_frame_ms||0).toFixed(1)} ms · ${v.draw} draw · ${v.efectos} efectos`:'Esperando métricas…'}
function nxSocialPadTick(now){
 if(!NX_CIUD_SESSION){NX_CIUD_PAD=[];requestAnimationFrame(nxSocialPadTick);return}
 const g=[...(navigator.getGamepads?.()||[])].find(Boolean),b=g?g.buttons.map(x=>x.pressed):[],edge=i=>b[i]&&!NX_CIUD_PAD[i];
 if(!NX_CIUD_PAUSA&&!NX_CIUD_AR_PARTIDA&&!NX_CIUD_PORTAL&&!NX_CIUD_CARGA&&!NX_CIUD_RETORNO&&$('sSocial')?.classList.contains('on')&&!NX_CIUD_DIALOGO&&!document.querySelector('.modal.on,.sob.on,.dlg.on')){
  if(edge(9))nxSocialTogglePausa();
  else if(NX_CIUD_CHAT){const delta=(edge(15)?1:0)-(edge(14)?1:0)+(edge(13)?2:0)-(edge(12)?2:0);if(delta)NX_CIUD_SESSION.send({tipo:'chat_mover',delta});else if(edge(0)||edge(2))NX_CIUD_SESSION.send({tipo:'chat_enviar'});else if(edge(1))NX_CIUD_SESSION.send({tipo:'chat_cerrar'});else if(edge(3))NX_CIUD_SESSION.send({tipo:'chat_siguiente'});}
  else if(edge(0))NX_CIUD_SESSION.send({tipo:'interactuar'});else if(edge(1))NX_CIUD_SESSION.send({tipo:'cerrar_dialogo'});else if(edge(3))NX_CIUD_SESSION.send({tipo:'chat_siguiente'});else if(edge(2))NX_CIUD_SESSION.send({tipo:'chat_enviar'});
 }
 NX_CIUD_PAD=b;requestAnimationFrame(nxSocialPadTick);
}
requestAnimationFrame(nxSocialPadTick);

const NX_DISTRITO_MAP={"pisos":[[-6,62,6,82,0.0],[-44,30,44,62,0.0],[-38,-19,38,16,5.4],[-64,-40,-38,10,10.8],[38,-40,64,10,10.8],[-38,-40,38,-33,10.8],[-34,-77,34,-54,16.2],[-29,-115,29,-91,21.6],[-24,-151,24,-129,27.0],[-79,-121,-43,-85,16.2],[-129,-121,-93,-85,21.6],[48,-85,88,-47,21.6],[48,-139,100,-99,27.0],[102,-85,142,-47,16.2]],"escaleras":[[0,30,0,16,10],[-24,-3,-38,-3,7],[24,-3,38,-3,7],[0,-19,0,-33,10],[0,-40,0,-54,10],[-25,-40,-25,-54,5],[25,-40,25,-54,5],[0,-77,0,-91,8],[0,-115,0,-129,8],[-43,-103,-29,-103,7],[-79,-103,-93,-103,7],[34,-63,48,-63,8],[69,-85,69,-99,7],[102,-63,88,-63,7]],"portales":[{"color":"#ffbb55","p":[[-8,8],[0,43]]},{"color":"#ff7799","p":[[8,8],[44.2,-8]]},{"color":"#60e5a0","p":[[-8,-10],[-61,-100]]},{"color":"#55caff","p":[[8,-10],[69,-65]]},{"color":"#b39bff","p":[[-24,5],[5,-103]]},{"color":"#8be8ff","p":[[24,5],[10,-145]]}],"sitios":[{"nombre":"Entrada / Nextor","x":3,"z":73},{"nombre":"Plaza Central","x":0,"z":-1},{"nombre":"Dr. Sitho","x":-26,"z":40},{"nombre":"Atelier Modista","x":25,"z":40},{"nombre":"Mercado Heróico","x":-29,"z":55},{"nombre":"Arena Heróica","x":51,"z":-18},{"nombre":"Jardines Colgantes","x":-61,"z":-103},{"nombre":"Foro de Artesanos","x":69,"z":-63},{"nombre":"Observatorio Astral","x":0,"z":-103},{"nombre":"Mirador Celeste","x":0,"z":-140},{"nombre":"Santuario Verde","x":-111,"z":-103},{"nombre":"Barrio Alto","x":74,"z":-119},{"nombre":"Dársena Baja","x":122,"z":-66}]};
// Misma paleta, símbolo del jugador y trazos de escaleras del mapa regular.
function nxSocialDibujarMapa(){
 const cv=$('mpCv');if(!cv||!NX_CIUD_PAUSA)return;const w=cv.clientWidth,h=cv.clientHeight;if(w<30||h<30)return;const dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
 const D=NX_DISTRITO_MAP,mi=[Math.min(...D.pisos.map(p=>p[0])),Math.min(...D.pisos.map(p=>p[1]))],ma=[Math.max(...D.pisos.map(p=>p[2])),Math.max(...D.pisos.map(p=>p[3]))],pad=13,sc=Math.min((w-pad*2)/(ma[0]-mi[0]),(h-pad*2)/(ma[1]-mi[1])),ox=(w-(ma[0]-mi[0])*sc)/2,oy=(h-(ma[1]-mi[1])*sc)/2,W=(x,z)=>[ox+(x-mi[0])*sc,oy+(z-mi[1])*sc];
 for(const [x,z,X,Z,a] of D.pisos){const p=W(x,z),q=W(X,Z),k=a/27;c.fillStyle=`rgb(${38+30*k|0},${44+30*k|0},${82+36*k|0})`;c.fillRect(p[0],p[1],q[0]-p[0],q[1]-p[1]);c.strokeStyle='rgba(245,166,35,.65)';c.lineWidth=1.3;c.strokeRect(p[0],p[1],q[0]-p[0],q[1]-p[1])}
 for(const [x,z,X,Z,an] of D.escaleras){const a=W(x,z),b=W(X,Z);c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineCap='butt';c.lineWidth=Math.max(2,an*sc);c.strokeStyle='#a49ac4';c.stroke();c.setLineDash([2,4]);c.lineWidth=Math.max(1,an*sc*.65);c.strokeStyle='rgba(20,16,40,.65)';c.stroke();c.setLineDash([])}
 for(const q of D.portales)for(const p of q.p){const a=W(...p);c.beginPath();c.arc(...a,Math.max(2.3,Math.min(4,sc*3)),0,Math.PI*2);c.lineWidth=1.5;c.strokeStyle=q.color;c.stroke()}
 const salida=W(0,80);c.fillStyle='#00ff9d';c.beginPath();c.arc(...salida,3,0,Math.PI*2);c.fill();
 // Numbered place markers avoid overlapping long labels on rotated mobile. Place markers at real coordinates; when needed, use a leader line.
 const used=[],r=Math.max(6,Math.min(10,sc*6)),offsets=[[0,0],[0,-2.2],[2.2,0],[-2.2,0],[0,2.2],[2.2,2.2],[-2.2,2.2],[2.2,-2.2],[-2.2,-2.2]];
 D.sitios.forEach((s,i)=>{const a=W(s.x,s.z);let b=a;for(const [dx,dy] of offsets){const q=[Math.max(r,Math.min(w-r,a[0]+dx*r)),Math.max(r,Math.min(h-r,a[1]+dy*r))];if(used.every(t=>Math.hypot(q[0]-t[0],q[1]-t[1])>2*r+1)){b=q;break}}used.push(b);if(Math.hypot(a[0]-b[0],a[1]-b[1])>1){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineWidth=1;c.strokeStyle='#ffd166';c.stroke()}c.beginPath();c.arc(...b,r,0,Math.PI*2);c.fillStyle='#ffd166';c.fill();c.strokeStyle='#0a1538';c.lineWidth=1;c.stroke();c.fillStyle='#0b1431';c.font=`bold ${Math.max(8,r+1)}px Orbitron,monospace`;c.textAlign='center';c.textBaseline='middle';c.fillText(String(i+1),b[0],b[1]+.5)});
 if(NX_PAUSA_POS){const p=NX_PAUSA_POS,a=W(p.x,p.z);c.save();c.translate(...a);c.rotate(Number.isFinite(p.rot)?Math.atan2(Math.cos(p.rot),Math.sin(p.rot))+Math.PI/2:0);c.beginPath();c.moveTo(0,-10);c.lineTo(7,7);c.lineTo(0,3);c.lineTo(-7,7);c.closePath();c.fillStyle='#f5a623';c.strokeStyle='#fff3c4';c.shadowColor='#ffd23a';c.shadowBlur=8;c.fill();c.shadowBlur=0;c.lineWidth=1.5;c.stroke();c.restore()}
}

// Keep the R6 access repair and all IDs. Only update the displayed label.
function nxSocialNombre(){const b=document.getElementById('mnCiudadela');if(b&&!nxSocialVisible()){b.remove();return;}const t=b?.querySelector('b');if(t&&t.textContent!=='DISTRITO CONVERGENTE')t.textContent='DISTRITO CONVERGENTE';if(b)b.title='Distrito Convergente'}
function nxSocialInstalarNombre(){const n=document.getElementById('mnOps');if(n){new MutationObserver(nxSocialNombre).observe(n,{childList:true});nxSocialNombre()}const sec=document.getElementById('sSocial');if(sec)sec.setAttribute('aria-label','Distrito Convergente');const f=document.getElementById('nxSocialFrame');if(f)f.title='Distrito Convergente'}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',nxSocialInstalarNombre,{once:true});else nxSocialInstalarNombre();
const NX_VOZ_CACHE=new Map(), NX_VOZ_ULT=new Map();let NX_VOZ_TURNO=0,NX_VOZ_ACTIVA=null;
function nxSocialListaVoz(id){
 if(!['sitho','modista','nextor'].includes(id))return [];
 const disponibles=id==='nextor'?2:4;
 const L=typeof vocesGuia==='function'?vocesGuia(id):Array.from({length:disponibles},(_,i)=>id+'_voz_'+(i+1)+'.mp3');
 return [...new Set(L.filter(f=>typeof f==='string'&&!(id==='nextor'&&/nextor_voz_[34]\.mp3$/i.test(f))))].map(f=>f.includes('/')?f:DIR+'sonidos/'+f);
}
function nxSocialAudioContext(){return _ctxM=_ctxM||new (window.AudioContext||window.webkitAudioContext)()}
function nxSocialCargarVoz(u,c){
 if(NX_VOZ_CACHE.has(u))return NX_VOZ_CACHE.get(u);
 const p=fetch(u).then(r=>{if(!r.ok)throw Error('Audio no disponible');return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>c.decodeAudioData(b,ok,no))).catch(()=>{NX_VOZ_CACHE.delete(u);return null});NX_VOZ_CACHE.set(u,p);return p;
}
function nxSocialPrecargarVoces(){try{if(MUTE)return;const c=nxSocialAudioContext();for(const id of ['nextor','sitho','modista'])for(const u of nxSocialListaVoz(id))nxSocialCargarVoz(u,c)}catch(e){}}
async function nxSocialVoz(id){
 const turno=++NX_VOZ_TURNO;
 try{if(MUTE)return;const c=nxSocialAudioContext();if(c.state==='suspended')await c.resume();
 const L=nxSocialListaVoz(id);if(!L.length)return;
 const clips=(await Promise.all(L.map(async u=>({u,b:await nxSocialCargarVoz(u,c)})))).filter(x=>x.b);
 if(turno!==NX_VOZ_TURNO||MUTE||!clips.length)return;
 const otros=clips.filter(x=>x.u!==NX_VOZ_ULT.get(id));const pool=otros.length?otros:clips;const elegido=pool[Math.floor(Math.random()*pool.length)];
 if(NX_VOZ_ACTIVA)try{NX_VOZ_ACTIVA.stop()}catch(e){}
 const src=c.createBufferSource(),g=c.createGain();src.buffer=elegido.b;const vol=Number(CFG.volumen_voz??1);g.gain.value=Math.max(0,Math.min(1.5,Number.isFinite(vol)?vol:1));src.connect(g).connect(c.destination);src.start();NX_VOZ_ULT.set(id,elegido.u);NX_VOZ_ACTIVA=src;src.onended=()=>{if(NX_VOZ_ACTIVA===src)NX_VOZ_ACTIVA=null;src.disconnect();g.disconnect()};
 }catch(e){console.warn('Voz NPC',e)}
}

function nxSocialCancelarVoz(){NX_VOZ_TURNO++;if(NX_VOZ_ACTIVA)try{NX_VOZ_ACTIVA.stop()}catch(e){}NX_VOZ_ACTIVA=null}

// El motor de Choques es online.html sin modificaciones. El iframe sólo transporta
// el código de sala entre los dos usuarios que ya confirmaron sus puestos.
let NX_CIUD_AR_PARTIDA=null;
function nxSocialDesmontarArena(){const a=NX_CIUD_AR_PARTIDA;NX_CIUD_AR_PARTIDA=null;if(a){a.frame.remove();a.ctx.finish()}}
function nxSocialCancelarArena(motivo){
 if(!NX_CIUD_AR_PARTIDA)return;
 nxSocialDesmontarArena();if(!NX_CIUD_SESSION)return;
 nxSocialInicioCarga('retorno');nxSocialMostrarCarga();musica('assets/nexotlan/musica/atrio.mp3');nxSocialCederControl();
 NX_CIUD_SESSION.send({tipo:'servicio_resume',modelo:esHeroina()?'heroina':'heroe',nombre:String(S.nombre||(esHeroina()?'Heroína':'Héroe')).slice(0,18),monedas:S.monedas||0,dia:(S.dia||0)+1,dia_nombre:diaNombre(S.dia),avatar:avatarPerfil()?new URL(avatarPerfil(),location.href).href:'',titulo:nxActTitulo(),ropa:nxSocialRopa()});
 if(motivo)toast(String(motivo).slice(0,100));
}
async function nxSocialPartidaArena(ctx){
 if(!NX_CIUD_SESSION||NX_CIUD_AR_PARTIDA||NX_CIUD_RETORNO||NX_CIUD_CARGA||!ctx.valid())throw Error('El Distrito no está disponible');
 const frame=document.createElement('iframe');frame.title='Choque Online';frame.allow='gamepad; fullscreen';frame.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;background:#000;z-index:180';
 const a={frame,ctx,jugando:false,primeraCarga:false};NX_CIUD_AR_PARTIDA=a;const c=nxSocialInicioCarga('arena');nxSocialMostrarCarga();NX_CIUD_SUSPENDIDO=false;NX_CIUD_SESSION.send({tipo:'servicio_suspend'});musica('');
 const esperar=async(fn,ms=38000)=>{const fin=Date.now()+ms;while(Date.now()<fin){if(NX_CIUD_AR_PARTIDA!==a||!ctx.valid())throw Error('Preparación cancelada');try{const v=fn();if(v)return v}catch(e){}await nxSocialEspera(80)}throw Error('No se pudo preparar el Choque Online')};
 try{
  // Dejar que Godot confirme la suspensión antes de cargar el segundo motor/interfaz.
  const suspendDeadline=Date.now()+1200;while(!NX_CIUD_SUSPENDIDO&&Date.now()<suspendDeadline&&NX_CIUD_AR_PARTIDA===a&&ctx.valid())await nxSocialEspera(25);
  if(NX_CIUD_AR_PARTIDA!==a||!ctx.valid())throw Error('Preparación cancelada');
  NX_CIUD_TRANSICIONES.push({fase:'arena_suspend',ms_total:performance.now()-c.inicio,confirmado:NX_CIUD_SUSPENDIDO,fecha:new Date().toISOString()});
  frame.addEventListener('load',()=>{if(!a.primeraCarga){a.primeraCarga=true;return}if(a.jugando&&NX_CIUD_AR_PARTIDA===a)nxSocialCancelarArena('')});
  frame.src='online.html';document.getElementById('stage').appendChild(frame);
  const doc=()=>frame.contentDocument,w=()=>frame.contentWindow,el=id=>doc()?.getElementById(id);
  await esperar(()=>w()?.ONLINE&&el('onCrear')&&el('onUnir'));NX_CIUD_TRANSICIONES.push({fase:'arena_online_cargado',ms_total:performance.now()-c.inicio,rol:ctx.rol});
  el('onNombre').value=(String(S.nombre||'Héroe').trim()||'Héroe').slice(0,18);
  if(ctx.rol==='host'){
   el('onCrear').click();const code=await esperar(()=>w().ONLINE.rol==='host'&&/^[A-Z0-9]{5}$/.test(w().ONLINE.code||'')&&el('onSalaCod')?.textContent===w().ONLINE.code?w().ONLINE.code:null);
   await ctx.publish(code);await esperar(()=>w().ONLINE.rivalOnline&&w().ONLINE.rivalNombre===ctx.rival&&el('onJugar')&&el('onJugar').style.display!=='none');
   if(!ctx.valid())throw Error('El otro jugador salió de la Arena');el('onJugar').click();
  }else{
   el('onCode').value=ctx.codigo;el('onUnir').click();
  }
  await esperar(()=>w().ONLINE.jugando&&el('bootScreen')?.classList.contains('hide'));NX_CIUD_TRANSICIONES.push({fase:'arena_choque_listo',ms_total:performance.now()-c.inicio,rol:ctx.rol});
  a.jugando=true;nxActEvento('choque');ctx.started().catch(e=>console.warn('No se pudo confirmar el inicio de Arena',e));await nxSocialTerminarCarga(false);if(NX_CIUD_AR_PARTIDA===a){frame.focus();w().focus()}
 }catch(e){if(NX_CIUD_AR_PARTIDA===a){ctx.abort(String(e?.message||e)).catch(err=>console.warn('Arena abortar',err));if(NX_CIUD_AR_PARTIDA===a)nxSocialCancelarArena('No se pudo preparar el Choque')}throw e}
}

// v475 · Actividades del Distrito (encargos, títulos, Taberna y Taller). Se cargan al entrar al Distrito
// para que cualquier actividad (incluida la Arena) cuente para los encargos del día.
let NX_ACT_PROMESA=null;
function nxActCargar(){if(window.nxActRegistrar)return Promise.resolve();if(NX_ACT_PROMESA)return NX_ACT_PROMESA;
 NX_ACT_PROMESA=new Promise((resolve,reject)=>{const sc=document.createElement('script');let t;const fin=err=>{clearTimeout(t);sc.onload=sc.onerror=null;if(err){sc.remove();NX_ACT_PROMESA=null;reject(err)}else resolve()};sc.src='social/compartido/actividades-r27.js?v=509a';sc.onload=()=>fin();sc.onerror=()=>fin(Error('Módulo no disponible'));t=setTimeout(()=>fin(Error('Tiempo de carga excedido')),25000);document.head.appendChild(sc)});return NX_ACT_PROMESA;}
// v508 · Con datos móviles lentos, la primera vez que se usaba una actividad o una máquina del Arcade su módulo
// tardaba más de 9 s y salía "Tiempo de carga excedido". Ahora el límite es de 25 s y, al entrar al Distrito, los
// módulos se descargan en segundo plano (quedan guardados en el teléfono y abren al instante, también sin red).
let NX_PRECALENTADO=false;
function nxSocialPrecalentar(){
 if(NX_PRECALENTADO||!NX_CIUD_SESSION)return;NX_PRECALENTADO=true;
 nxActCargar().then(()=>{const v=window.NX_ACT_V||'490a';
  // v509 · además de guardarlos, el marco y el Arcade quedan ya cargados en memoria (abrir una máquina no espera red)
  fetch('social/compartido/marco-r27.css?v='+v).catch(()=>{});
  const sc=u=>new Promise(ok=>{const e=document.createElement('script');e.src=u+'?v='+v;e.onload=e.onerror=()=>ok();document.head.appendChild(e)});
  setTimeout(async()=>{if(!window.NXMarco)await sc('social/compartido/marco-r22.js');if(window.NXArcade?.UI!==v)await sc('social/arcades/arcade-r40.js');},600);
 }).catch(()=>{NX_PRECALENTADO=false});
}
function nxActEvento(ev,datos){nxActCargar().then(()=>window.nxActRegistrar?.(ev,datos)).catch(e=>console.warn('Encargos',e))}
async function nxActServicio(id,m){if(!NX_CIUD_SESSION||NX_CIUD_RETORNO||NX_CIUD_CARGA)return;const ses=NX_CIUD_SESSION;try{await nxActCargar();if(NX_CIUD_SESSION===ses&&!NX_CIUD_RETORNO&&!NX_CIUD_CARGA)await window.nxActAbrir(id,m);}catch(e){console.warn('Actividad',e);if(NX_CIUD_SESSION===ses)toast('Actividad no disponible ('+String(e?.message||e).slice(0,80)+'). Intenta nuevamente.');}}
function nxActTitulo(){return String(S?.distrito_act?.titulo_nombre||'').slice(0,32)}

// R19: load the Academy adapter only on interaction.
let NX_ACADEMIA_IMPORTANDO=false;
async function nxAcademiaServicio(m){if(NX_ACADEMIA_IMPORTANDO||!NX_CIUD_SESSION||NX_CIUD_RETORNO||NX_CIUD_CARGA)return;const ses=NX_CIUD_SESSION;NX_ACADEMIA_IMPORTANDO=true;try{if(typeof window.nxAcademiaAbrir!=='function'){await new Promise((resolve,reject)=>{const sc=document.createElement('script');let timer;const fin=err=>{clearTimeout(timer);sc.onload=sc.onerror=null;if(err){sc.remove();reject(err)}else resolve()};sc.src='social/academia/servicio-r19.js?v=492a';sc.onload=()=>fin();sc.onerror=()=>fin(Error('Módulo no disponible'));timer=setTimeout(()=>fin(Error('Tiempo de carga excedido')),9000);document.head.appendChild(sc)})}if(NX_CIUD_SESSION===ses&&!NX_CIUD_RETORNO&&!NX_CIUD_CARGA)await window.nxAcademiaAbrir(m);}catch(e){console.warn('Academia',e);if(NX_CIUD_SESSION===ses)toast('Academia no disponible. Intenta nuevamente.');}finally{NX_ACADEMIA_IMPORTANDO=false;}}

// ── v480 · SONIDO DEL AGUA (sintetizado, sin archivos) ──────────────────────────────────────────────────────
// Godot manda 5 veces por segundo {c, cp, f, fp}: volumen 0–1 y paneo de la cascada y de la fuente más cercanas.
// Cascada: estruendo grave (ruido café) + rugido de banda media que "respira" + salpicaduras en granos agudos.
// Fuente: lámina de agua (siseo suave) + gotas y burbujas (Minnaert: senoidal con chirrido ascendente y caída rápida).
// Cada sonido se genera una sola vez (8 s, en bucle sin costura por fundido cruzado) y respeta el silencio del juego.
let NX_AGUA=null;
function nxAguaBiquad(x,tipo,f,q,sr){      // filtro RBJ sobre un Float32Array (en sitio)
 const w=2*Math.PI*f/sr,cs=Math.cos(w),al=Math.sin(w)/(2*q);let b0,b1,b2;
 if(tipo==='lp'){b0=(1-cs)/2;b1=1-cs;b2=(1-cs)/2}else if(tipo==='hp'){b0=(1+cs)/2;b1=-(1+cs);b2=(1+cs)/2}else{b0=al;b1=0;b2=-al}
 const a0=1+al,a1=-2*cs,a2=1-al;b0/=a0;b1/=a0;b2/=a0;const c1=a1/a0,c2=a2/a0;let x1=0,x2=0,y1=0,y2=0;
 for(let i=0;i<x.length;i++){const y=b0*x[i]+b1*x1+b2*x2-c1*y1-c2*y2;x2=x1;x1=x[i];y2=y1;y1=y;x[i]=y}return x}
function nxAguaLfo(n,sr,periodos,prof){const f=new Float32Array(n),ph=periodos.map(()=>Math.random()*6.283),paso=64;      // se calcula cada 64 muestras e interpola
 let prev=1;for(let i0=0;i0<n;i0+=paso){let v=0;for(let k=0;k<periodos.length;k++)v+=Math.sin(6.283*(i0+paso)/(sr*periodos[k])+ph[k]);const sig=1+prof*v/periodos.length;
  for(let i=i0;i<Math.min(n,i0+paso);i++)f[i]=prev+(sig-prev)*(i-i0)/paso;prev=sig}return f}
function nxAguaGranos(d,sr,porSeg,fn){const n=d.length,total=Math.round(n/sr*porSeg);for(let g=0;g<total;g++)fn(Math.floor(Math.random()*n))}
async function nxAguaBucle(c,canales,seg,llenar){      // un canal por vez, cediendo el hilo entre canales para no trabar el juego
 const sr=24000,xf=Math.round(sr*.6),n=Math.round(sr*seg),buf=c.createBuffer(canales,n,sr);      // 24 kHz: suficiente para agua y la mitad de cálculo
 for(let ch=0;ch<canales;ch++){await new Promise(r=>setTimeout(r,30));const t=new Float32Array(n+xf);llenar(t,sr,ch);
  for(let i=0;i<xf;i++){const k=i/xf;t[i]=t[i]*Math.sqrt(k)+t[n+i]*Math.sqrt(1-k)}      // fundido cruzado: el final empata con el inicio
  let pk=0;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(t[i]));const g=.9/(pk||1);const out=buf.getChannelData(ch);for(let i=0;i<n;i++)out[i]=t[i]*g}
 return buf}
function nxAguaCascada(t,sr){
 const n=t.length;let b=0;
 const grave=new Float32Array(n);for(let i=0;i<n;i++){b=(b+.02*(Math.random()*2-1))/1.02;grave[i]=b*3.2}
 nxAguaBiquad(grave,'lp',180,.7,sr);
 const medio=new Float32Array(n);for(let i=0;i<n;i++)medio[i]=Math.random()*2-1;
 nxAguaBiquad(medio,'bp',700,.55,sr);nxAguaBiquad(medio,'lp',2600,.7,sr);
 const resp=nxAguaLfo(n,sr,[.9,1.7,3.1,5.3],.55);
 const alto=new Float32Array(n);
 nxAguaGranos(alto,sr,140,i0=>{const dur=Math.round(sr*(.01+Math.random()*.05)),a=Math.pow(Math.random(),2.2)*.9,fc=1800+Math.random()*5000;
  const tmp=new Float32Array(dur);for(let i=0;i<dur;i++)tmp[i]=(Math.random()*2-1)*Math.exp(-i/(dur*.28));nxAguaBiquad(tmp,'bp',fc,1.2,sr);
  for(let i=0;i<dur&&i0+i<n;i++)alto[i0+i]+=tmp[i]*a});
 nxAguaBiquad(alto,'hp',1200,.7,sr);
 for(let i=0;i<n;i++)t[i]=grave[i]*.9+medio[i]*1.25*resp[i]+alto[i]*.55;
}
function nxAguaFuente(t,sr){
 const n=t.length;
 const lam=new Float32Array(n);for(let i=0;i<n;i++)lam[i]=Math.random()*2-1;
 nxAguaBiquad(lam,'bp',2400,.6,sr);nxAguaBiquad(lam,'hp',600,.7,sr);
 const mov=nxAguaLfo(n,sr,[.45,.8,1.3],.4);for(let i=0;i<n;i++)t[i]=lam[i]*.22*mov[i];
 nxAguaGranos(t,sr,95,i0=>{      // burbujas y gotas
  const r=Math.random(),f0=r<.7?500+Math.random()*1500:1500+Math.random()*2500,tau=.003+Math.random()*.012,a=.05+Math.pow(Math.random(),3)*.45;
  const dur=Math.round(sr*tau*6);let ph=0;
  for(let i=0;i<dur&&i0+i<n;i++){const tt=i/sr,f=f0*(1+.12*tt/tau);ph+=6.283*f/sr;const env=Math.exp(-tt/tau)*Math.min(1,i/(sr*.0006));t[i0+i]+=Math.sin(ph)*env*a}
 });
 nxAguaGranos(t,sr,22,i0=>{const dur=Math.round(sr*(.006+Math.random()*.012)),a=.12+Math.random()*.2;for(let i=0;i<dur&&i0+i<n;i++)t[i0+i]+=(Math.random()*2-1)*a*Math.exp(-i/(dur*.25))});      // salpicones
}
// v482 · El sonido se calcula en un hilo aparte (Web Worker): en el hilo principal frenaba al Distrito ~40–150 ms
// la primera vez que te acercabas al agua. Si el navegador no permite el hilo, se calcula como antes.
let NX_AGUA_W=null;
function nxAguaWorker(){
 if(NX_AGUA_W!==null)return NX_AGUA_W;
 try{
  const src=[nxAguaBiquad,nxAguaLfo,nxAguaGranos,nxAguaCascada,nxAguaFuente].map(f=>f.toString()).join('\n')+
   `\nonmessage=e=>{const {id,tipo,seg,sr,canales}=e.data,xf=Math.round(sr*.6),n=Math.round(sr*seg),out=[];
    for(let ch=0;ch<canales;ch++){const t=new Float32Array(n+xf);(tipo==='cascada'?nxAguaCascada:nxAguaFuente)(t,sr);
     for(let i=0;i<xf;i++){const k=i/xf;t[i]=t[i]*Math.sqrt(k)+t[n+i]*Math.sqrt(1-k)}
     let pk=0;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(t[i]));const g=.9/(pk||1),o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=t[i]*g;out.push(o)}
    postMessage({id,out},out.map(o=>o.buffer))};`;
  NX_AGUA_W=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));
 }catch(e){NX_AGUA_W=false}
 return NX_AGUA_W;
}
function nxAguaGenerar(c,tipo,seg){
 const w=nxAguaWorker(),sr=24000;
 if(!w)return nxAguaBucle(c,2,seg,tipo==='cascada'?nxAguaCascada:nxAguaFuente);
 return new Promise((ok,mal)=>{const id=Math.random();
  const fin=e=>{if(e.data.id!==id)return;w.removeEventListener('message',fin);const buf=c.createBuffer(2,e.data.out[0].length,sr);e.data.out.forEach((o,ch)=>buf.copyToChannel(o,ch));ok(buf)};
  w.addEventListener('message',fin);w.addEventListener('error',()=>{NX_AGUA_W=false;ok(nxAguaBucle(c,2,seg,tipo==='cascada'?nxAguaCascada:nxAguaFuente))},{once:true});w.postMessage({id,tipo,seg,sr,canales:2})});
}
function nxAguaIniciar(){
 if(NX_AGUA)return NX_AGUA;
 const c=_ctxM=_ctxM||new (window.AudioContext||window.webkitAudioContext)();
 const sale=c.createGain();sale.gain.value=1;sale.connect(c.destination);
 const pista=nivel=>{const pan=c.createStereoPanner?c.createStereoPanner():null,g=c.createGain();g.gain.value=0;if(pan)pan.connect(g);g.connect(sale);return {pan,g,nivel,src:null}};
 NX_AGUA={c,sale,cascada:pista(.55),fuente:pista(.42)};
 const arrancar=(p,buf)=>{const src=c.createBufferSource();src.buffer=buf;src.loop=true;src.connect(p.pan||p.g);src.start();p.src=src};
 (async()=>{try{arrancar(NX_AGUA.cascada,await nxAguaGenerar(c,'cascada',8));arrancar(NX_AGUA.fuente,await nxAguaGenerar(c,'fuente',7))}catch(e){console.warn('Distrito: sonido del agua no disponible',e)}})();
 return NX_AGUA;
}
function nxSocialAgua(m){
 try{
  if(!m)return;const c=Math.max(0,Math.min(1,+m.c||0)),f=Math.max(0,Math.min(1,+m.f||0));
  if(!NX_AGUA&&((c<.01&&f<.01)||(typeof MUTE!=='undefined'&&MUTE)))return;      // no se genera nada hasta que haga falta
  const A=nxAguaIniciar(),ctx=A.c;if(ctx.state==='suspended')ctx.resume();
  const callado=(typeof MUTE!=='undefined'&&MUTE)||!!NX_CIUD_RETORNO||document.hidden,vol=Math.max(0,Math.min(1.5,+(typeof CFG!=='undefined'&&CFG.volumen_sfx)||1));
  const t=ctx.currentTime;
  [[A.cascada,c,+m.cp||0],[A.fuente,f,+m.fp||0]].forEach(([p,v,pan])=>{p.g.gain.setTargetAtTime(callado?0:v*p.nivel*vol,t,.25);if(p.pan)p.pan.pan.setTargetAtTime(Math.max(-1,Math.min(1,pan)),t,.3)});
 }catch(e){}
}
function nxSocialAguaParar(){if(!NX_AGUA)return;try{const t=NX_AGUA.c.currentTime;NX_AGUA.cascada.g.gain.setTargetAtTime(0,t,.15);NX_AGUA.fuente.g.gain.setTargetAtTime(0,t,.15)}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)nxSocialAguaParar()});

// ── v487 · Dormir en una cama de la Posada: pasa un día (como Descansar en la aventura) y deja "bien descansado"
let NX_DESCANSANDO=false;
async function nxSocialDescansar(){
 if(nxDistCandado('posada'))return;
 if(NX_DESCANSANDO||!NX_CIUD_SESSION||NX_CIUD_RETORNO||NX_CIUD_CARGA)return;NX_DESCANSANDO=true;
 try{
  await nxActCargar();const r=window.nxActDescansar?.();if(!r||!r.ok){toast(r?.txt||'No se pudo descansar ahora.');return}
  const n=document.getElementById('noche');
  if(n){document.getElementById('nocheT').textContent='DÍA '+r.dia;document.getElementById('nocheS').textContent=String(r.nombre||'').toUpperCase();n.style.display='flex';n.style.zIndex='400';requestAnimationFrame(()=>n.classList.add('on'));}
  try{nxSocialSon('aceptar')}catch(_){}
  await nxSocialEspera(1500);nxSocialHud();
  if(n){n.classList.remove('on');setTimeout(()=>{n.style.display='';n.style.zIndex=''},500);}
  toast(r.bono?'🌙 ¡Bien descansado! Tu próxima recompensa de minijuego hoy vale 50 % más.':'🌙 Descansaste: comienza un nuevo día de viaje.');
 }catch(e){console.warn('Descansar',e)}finally{NX_DESCANSANDO=false}
}

// v505 · Aviso en el Modo Aventura cuando se enciende una máquina del Arcade (una vez por partida, con el mapa libre)
function nxArcadeAviso(){
 try{
  if(!S||EDITOR||document.hidden||typeof nxSocialVisible!=='function'||!nxSocialVisible())return;
  if(!$('sMapa')?.classList.contains('on')||document.querySelector('.modal.on,.sob.on,.dlg.on,#nxTrans.on')||!$('carga').hidden)return;
  S.avisos_arcade=S.avisos_arcade&&typeof S.avisos_arcade==='object'?S.avisos_arcade:{};
  const id=Object.keys(NX_ARCADE_REQ).find(k=>!S.avisos_arcade[k]&&nxArcadeAbierta(k));if(!id)return;
  S.avisos_arcade[id]=Date.now();guardar();const i=NX_ARCADE_INFO[id];
  try{if(!MUTE)sonMonedas()}catch(_){}
  mensaje('🕹️ ¡NUEVA MÁQUINA EN EL ARCADE!',`<img src="${i.img}" alt="" style="display:block;width:100%;max-width:340px;margin:0 auto 10px;image-rendering:pixelated;border:2px solid #f0a52c;box-shadow:0 0 18px rgba(240,165,44,.45)">
   <b style="font-size:17px;color:#ffd166">${esc(i.nombre)}</b><br>ya está encendida en el <b>Arcade Nexotlan</b>, la Lonja del Distrito Convergente.<br>
   <span style="color:var(--muted)">${esc(i.txt)}</span><br><span style="color:var(--muted)">Entra desde <b>🌐 DISTRITO CONVERGENTE</b> en el menú.</span>`,[['¡GENIAL!','gold']]);
 }catch(e){}
}
setInterval(nxArcadeAviso,1100);
