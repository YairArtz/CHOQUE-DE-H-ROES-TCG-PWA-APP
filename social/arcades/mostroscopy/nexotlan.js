(() => {
  'use strict';
  // Lifecycle adapted from the documented Koatl Lite 2.3 same-origin envelope.
  const session=new URLSearchParams(location.search).get('sesion');
  const origin=location.origin;
  const hosted=parent!==window&&/^https?:$/.test(location.protocol)&&Boolean(session);
  const sent=new Set();
  const lifecycle=new AbortController();
  function send(verb,result) {
    if(!hosted)return;
    parent.postMessage({tipo:'mostroscopy:'+verb,version:'0.1.0',sesion:session,
      ...(result?{resultado:result}:{})},origin);
  }
  window.MostroNexo={
    hosted,send,
    result(result) {
      if(sent.has(result.id_partida))return;
      sent.add(result.id_partida);send('resultado',result);
    },
    listen(handlers) {
      addEventListener('message',e=>{
        if(!hosted||e.source!==parent||e.origin!==origin||e.data?.sesion!==session)return;
        const prefix='mostroscopy:';
        if(typeof e.data.tipo!=='string'||!e.data.tipo.startsWith(prefix))return;
        const action=e.data.tipo.slice(prefix.length);
        if(Object.hasOwn(handlers,action))handlers[action]();
      },{signal:lifecycle.signal});
    },
    close(){lifecycle.abort();}
  };
})();
