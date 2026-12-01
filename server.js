const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');
const crypto = require('crypto');
const PORT = process.env.PORT || 10000;
const server = http.createServer((req,res)=>{
  if(req.url === '/health'){res.writeHead(200,{'content-type':'text/plain'});return res.end('Bloquelandia server OK');}
  if(req.url === '/' || req.url === '/index.html'){res.writeHead(200,{'content-type':'text/html; charset=utf-8'});return fs.createReadStream(path.join(__dirname,'index.html')).pipe(res);}
  res.writeHead(404,{'content-type':'text/plain'});res.end('Not found');
});
const wss = new WebSocketServer({server, maxPayload: 32 * 1024 * 1024});
const rooms = new Map();
const code = () => crypto.randomBytes(4).toString('hex').slice(0,6).toUpperCase();
const send = (ws,obj)=>{if(ws.readyState===1)ws.send(JSON.stringify(obj));};
function leave(ws){
  const r=ws.room && rooms.get(ws.room); if(!r)return;
  if(r.host===ws){if(r.guest)send(r.guest,{t:'host-left'});rooms.delete(ws.room);}
  else if(r.guest===ws){r.guest=null;send(r.host,{t:'peer-left'});}
  ws.room=null;ws.role=null;
}
wss.on('connection',ws=>{
  ws.on('message',raw=>{
    let m;try{m=JSON.parse(raw.toString());}catch{return send(ws,{t:'error',message:'Mensaje inválido.'});}
    if(m.t==='create'){
      if(ws.room)leave(ws);
      let id;do{id=code()}while(rooms.has(id));
      const room={password:String(m.password||''),host:ws,guest:null,world:null};rooms.set(id,room);ws.room=id;ws.role='host';send(ws,{t:'created',code:id});return;
    }
    if(m.t==='join'){
      const id=String(m.code||'').toUpperCase(),r=rooms.get(id);
      if(!r)return send(ws,{t:'error',message:'No existe esa sala o el anfitrión ya se desconectó.'});
      if(r.password!==String(m.password||''))return send(ws,{t:'error',message:'Contraseña incorrecta.'});
      if(r.guest&&r.guest.readyState===1)return send(ws,{t:'error',message:'La sala ya está llena.'});
      if(ws.room)leave(ws);r.guest=ws;ws.room=id;ws.role='guest';send(ws,{t:'joined',code:id});
      if(r.world)send(ws,{t:'world',world:r.world});return;
    }
    const r=ws.room&&rooms.get(ws.room);if(!r)return;
    if(m.t==='world'&&ws===r.host){r.world=m.world;if(r.guest)send(r.guest,{t:'world',world:r.world});return;}
    if(m.t==='block'&&Number.isInteger(m.k)&&Number.isInteger(m.v)&&m.k>=0&&m.k<30000000&&m.v>=0&&m.v<=255){
      const target=ws===r.host?r.guest:r.host;if(target)send(target,{t:'block',k:m.k,v:m.v});return;
    }
    if(m.t==='pos'&&Array.isArray(m.p)&&m.p.length>=4&&m.p.slice(0,4).every(Number.isFinite)){
      const target=ws===r.host?r.guest:r.host;if(target)send(target,{t:'pos',p:m.p.slice(0,4)});return;
    }
    if(m.t==='entities'&&ws===r.host&&m.data&&typeof m.data==='object'){
      if(r.guest)send(r.guest,{t:'entities',data:m.data});return;
    }
    if(m.t==='entity-hit'&&ws===r.guest&&['animal','mob'].includes(m.kind)&&Number.isInteger(m.id)){
      send(r.host,{t:'entity-hit',kind:m.kind,id:m.id,dmg:Number(m.dmg)||1,fx:Number(m.fx)||0,fz:Number(m.fz)||0,kb:Number(m.kb)||0});return;
    }
    if(m.t==='drop-create'&&ws===r.guest&&Array.isArray(m.d)&&m.d.length>=9){send(r.host,{t:'drop-create',d:m.d});return;}
    if(m.t==='pickup-request'&&ws===r.guest&&Number.isInteger(m.id)){send(r.host,{t:'pickup-request',id:m.id});return;}
    if(m.t==='pickup'&&ws===r.host&&Number.isInteger(m.id)){if(r.guest)send(r.guest,{t:'pickup',id:m.id,item:m.item,n:m.n,dm:m.dm});return;}
    if(m.t==='chest'&&Number.isInteger(m.k)&&m.k>=0&&m.k<30000000&&(m.c===null||Array.isArray(m.c))){
      const target=ws===r.host?r.guest:r.host;if(target)send(target,{t:'chest',k:m.k,c:m.c});return;
    }
    if(m.t==='furnace'&&Number.isInteger(m.k)&&m.k>=0&&m.k<30000000&&(m.f===null||(typeof m.f==='object'&&m.f!==null))){
      const target=ws===r.host?r.guest:r.host;if(target)send(target,{t:'furnace',k:m.k,f:m.f});return;
    }
  });
  ws.on('close',()=>leave(ws));ws.on('error',()=>leave(ws));
});
server.listen(PORT,'0.0.0.0',()=>console.log('Bloquelandia listening on '+PORT));
