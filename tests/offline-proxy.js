// A real network interruption works around Playwright WebKit issue #42775.
// CONNECT tunnels remain encrypted; no request/response payloads are retained.
import http from 'node:http';
import net from 'node:net';
export async function offlineProxy(){
  let blocked=false,blockedRequests=0;const sockets=new Set();
  const track=socket=>{if(sockets.has(socket))return socket;sockets.add(socket);socket.on('close',()=>sockets.delete(socket));socket.on('error',()=>{});return socket};
  const server=http.createServer((req,res)=>{
    if(blocked){blockedRequests++;req.socket.destroy();return}
    const url=new URL(req.url);const outgoing=http.request(url,{method:req.method,headers:req.headers},incoming=>{res.writeHead(incoming.statusCode,incoming.headers);incoming.pipe(res)});
    outgoing.on('socket',track);outgoing.on('error',()=>res.destroy());req.pipe(outgoing);
  });
  server.on('connection',track);
  server.on('connect',(req,client,head)=>{
    if(blocked){blockedRequests++;client.destroy();return}
    const url=new URL('http://'+req.url);
    const upstream=track(net.connect(Number(url.port)||443,url.hostname,()=>{client.write('HTTP/1.1 200 Connection Established\r\n\r\n');if(head.length)upstream.write(head);client.pipe(upstream);upstream.pipe(client)}));
    upstream.on('error',()=>client.destroy());
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  return {server:`http://127.0.0.1:${server.address().port}`,
    block(){blocked=true;for(const socket of sockets)socket.destroy()},
    get blockedRequests(){return blockedRequests},
    async close(){for(const socket of sockets)socket.destroy();await new Promise(resolve=>server.close(resolve))}
  };
}
