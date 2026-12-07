import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { networkInterfaces } from 'node:os';
import { randomBytes } from 'node:crypto';
import qrcode from './dist/assets/qrcode.mjs';
import { createInterface } from 'node:readline/promises';

const root = fileURLToPath(new URL('./dist/', import.meta.url));
const tablet = process.argv.includes('--tablet');
async function privateAddress() {
  const entries = Object.entries(networkInterfaces()).flatMap(([name, list]) =>
    (list || []).filter(({address, internal}) => !internal &&
      /^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(address))
      .map(({address}) => ({name, address})));
  if (!entries.length) {
    console.error('Connectez le PC et la tablette au même Wi-Fi privé.');
    process.exit(1);
  }
  console.log('Démo sur réseau privé. Utilisez uniquement des données fictives.');
  entries.forEach(({name,address}, i) => console.log(`${i+1}. ${name} · ${address}`));
  const input = createInterface({input:process.stdin, output:process.stdout});
  try {
    for (;;) {
      const reply = await input.question('Numéro du réseau à utiliser (Entrée pour quitter) ? ');
      if (!reply.trim()) process.exit(0);
      const entry = entries[Number(reply)-1];
      if (entry) return entry.address;
    }
  } finally { input.close(); }
}
const host = tablet ? await privateAddress() : '127.0.0.1';
const port = Number(process.env.DALANDAN_PORT || (tablet ? 4174 : 4173));
const prefix = tablet ? '/' + randomBytes(8).toString('hex') : '';
const types = {
  '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.mjs':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.jpeg':'image/jpeg', '.mp3':'audio/mpeg', '.webp':'image/webp', '.svg':'image/svg+xml', '.txt':'text/plain; charset=utf-8',
};

const chatRoles = new Set(['FD','AS','AN','MF','OD']);
const chatRooms = {plateau:[], almadies:[]};
let messageId=0;
for(const messages of Object.values(chatRooms)){
  messages.push({id:++messageId,from:'AN',text:'Bonjour. Merci de confirmer la réception des bijoux en caisse.',at:Date.now()});
  messages.push({id:++messageId,from:'MF',text:'Bien reçu. Je vous préviens dès que le paiement est enregistré.',at:Date.now()});
}
function sendJson(response,status,data){
  response.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}).end(JSON.stringify(data));
}
async function chatRequest(request,response,branch){
  if(!Object.hasOwn(chatRooms,branch))return sendJson(response,404,{error:'Boutique inconnue'});
  const room=chatRooms[branch];
  if(request.method==='GET')return sendJson(response,200,room);
  if(request.method!=='POST')return sendJson(response,405,{error:'Méthode indisponible'});
  if(request.headers.origin!==`http://${host}:${port}` || !String(request.headers['content-type']).startsWith('application/json'))
    return sendJson(response,403,{error:'Origine invalide'});
  const chunks=[];
  let bytes=0;
  for await(const chunk of request){
    bytes+=chunk.length;
    if(bytes>6000)return sendJson(response,413,{error:'Message trop long'});
    chunks.push(chunk);
  }
  let payload;
  try { payload=JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { return sendJson(response,400,{error:'Message illisible'}); }
  const message=typeof payload?.text==='string'?payload.text.trim():'';
  if(!message||message.length>600||!chatRoles.has(payload?.from))return sendJson(response,400,{error:'Message ou profil invalide'});
  room.push({id:++messageId,from:payload.from,text:message,at:Date.now()});
  if(room.length>200)room.shift();
  return sendJson(response,201,room);
}

const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, `http://${host}:${port}`).pathname);
    if (tablet && (request.headers.host !== host+':'+port || !pathname.startsWith(prefix+'/'))) {
      response.writeHead(404).end(); return;
    }
    const path = pathname.slice(prefix.length);
    if(path.startsWith('/api/chat/'))return await chatRequest(request,response,path.slice('/api/chat/'.length));
    if (!['GET','HEAD'].includes(request.method)) {
      response.writeHead(405, { Allow:'GET, HEAD' }).end();
      return;
    }
    const file = resolve(root, '.' + (path === '/' ? '/index.html' : path));
    if (!file.startsWith(resolve(root) + sep)) { response.writeHead(403).end(); return; }
    const body = await readFile(file);
    response.writeHead(200, {
      'Content-Type': types[extname(file)] || 'application/octet-stream',
      'X-Content-Type-Options':'nosniff',
      'Content-Security-Policy':"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'",
      'Cache-Control':'no-cache',
    });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch (error) {
    response.writeHead(error instanceof URIError ? 400 : error.code === 'ENOENT' ? 404 : 500).end();
  }
});

server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? `Le port ${port} est déjà utilisé.` : error.message);
  process.exitCode = 1;
});
server.listen(port, host, () => {
  const url = `http://${host}:${port}${prefix}/`;
  if (!tablet) { console.log('DALANDA · '+url); return; }
  const demo = url+'#demonstration';
  const qr = qrcode(0, 'M');
  qr.addData(demo);
  qr.make();
  console.log('Scannez ce QR avec la tablette.');
  console.log(qr.createASCII(1, 4));
  console.log('Adresse à ouvrir sur la tablette\n'+demo+'\nGardez la fenêtre ouverte. Ctrl+C coupe le partage.');
});
