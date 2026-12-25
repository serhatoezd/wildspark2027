const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'../welt');
const s=http.createServer((q,r)=>{const u=q.url.split('?')[0];if(u==='/')return r.writeHead(200,{'content-type':'text/html'}).end('<meta charset=utf-8><script src="karte.js"></script><script src="malen.js"></script>');fs.readFile(path.join(root,u),(e,b)=>{if(e){r.writeHead(404);return r.end()}r.end(b)})}).listen(0,async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('FEHLER',e.message));await p.goto('http://localhost:'+s.address().port+'/');
await p.addScriptTag({content:fs.readFileSync(path.join(__dirname,'region-malen.js'),'utf8')});
const d=await p.evaluate(async()=>{await bilderBereit;return maleRegion()});fs.writeFileSync(process.argv[2]||'region.png',Buffer.from(d.split(',')[1],'base64'));await b.close();s.close()});
