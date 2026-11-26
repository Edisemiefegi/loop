// Local prototype server: serves the page and looks up link previews. Listens on this computer only.
import http from 'node:http';import https from 'node:https';import dns from 'node:dns';import net from 'node:net';import {readFile} from 'node:fs/promises';
const PORT=8765,ROOT=new URL('./',import.meta.url);
const block=new net.BlockList();
for(const [a,n] of [['0.0.0.0',8],['10.0.0.0',8],['100.64.0.0',10],['127.0.0.0',8],['169.254.0.0',16],['172.16.0.0',12],['192.0.0.0',24],['192.168.0.0',16],['198.18.0.0',15],['224.0.0.0',3]])block.addSubnet(a,n,'ipv4');
const open=ip=>net.isIPv4(ip)?!block.check(ip,'ipv4'):/^[23]/i.test(ip)&&!/^(2001:0?:|2001:db8:|2002:)/i.test(ip);
const lookup=(h,o,cb)=>dns.lookup(h,{...o,all:true},(e,list)=>{if(e)return cb(e);if(!list.length||list.some(x=>!open(x.address)))return cb(new Error('blocked address'));o.all?cb(null,list):cb(null,list[0].address,list[0].family)});
function get(raw,{max,type,hops=4,ua}){return new Promise((ok,no)=>{
 let u;try{u=new URL(raw)}catch{return no(new Error('bad url'))}
 const host=u.hostname.replace(/^\[|\]$/g,'');
 if(!/^https?:$/.test(u.protocol)||u.username||u.password||(u.port&&!['80','443'].includes(u.port))||(net.isIP(host)&&!open(host)))return no(new Error('blocked url'));
 const q=(u.protocol==='https:'?https:http).get(u,{lookup,timeout:7000,headers:{'user-agent':ua||'Mozilla/5.0 (compatible; LinkPreview/1.0)','accept':type==='image'?'image/*':'text/html,application/json','accept-language':'en'}},r=>{
  if([301,302,303,307,308].includes(r.statusCode)&&r.headers.location){r.resume();if(!hops)return no(new Error('too many redirects'));return get(new URL(r.headers.location,u).href,{max,type,hops:hops-1,ua}).then(ok,no)}
  const ct=(r.headers['content-type']||'').split(';')[0];
  if(r.statusCode!==200||(type==='image'&&!/^image\/(jpeg|png|webp|gif|avif)$/.test(ct))){r.resume();return no(new Error('status '+r.statusCode))}
  const b=[];let n=0;r.on('data',c=>{n+=c.length;if(n>max){if(type==='image'){r.destroy();no(new Error('too big'))}else{b.push(c);ok({url:u.href,ct,body:Buffer.concat(b)});r.destroy()}}else b.push(c)});r.on('end',()=>ok({url:u.href,ct,body:Buffer.concat(b)}));r.on('error',no)});
 q.setTimeout(7000,()=>q.destroy(new Error('timeout')));q.on('error',no);setTimeout(()=>q.destroy(new Error('timeout')),12000).unref()})}
const dec=s=>String(s||'').replace(/&#x([0-9a-f]+);/gi,(_,h)=>String.fromCodePoint(parseInt(h,16))).replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(+n)).replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').trim();const cut=s=>dec(s).slice(0,300);
function meta(html){const m={};for(const t of html.match(/<meta\b[^>]*>/gi)||[]){const k=/(?:property|name)\s*=\s*["']([^"']+)["']/i.exec(t)?.[1]?.toLowerCase(),v=/content\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(t);if(k&&v&&!m[k])m[k]=dec(v[1]??v[2])}m.title_=dec(/<title[^>]*>([^<]*)/i.exec(html)?.[1]);return m}
async function preview(raw){
 const first=new URL(raw);let url=first.href,o={},m={};
 const json=async x=>{try{return JSON.parse((await get(x,{max:4e5})).body.toString())}catch{return{}}};
 if(/^(vm|vt)\.tiktok\.com$/.test(first.hostname)||/^\/t\//.test(first.pathname)&&/tiktok\.com$/.test(first.hostname)){try{url=(await get(url,{max:2e6})).url}catch{}}
 const h=new URL(url).hostname.replace(/^(www|m)\./,''),e=encodeURIComponent(url);
 if(h==='tiktok.com')o=await json('https://www.tiktok.com/oembed?url='+e);
 else if(h==='youtube.com'||h==='youtu.be')o=await json('https://www.youtube.com/oembed?format=json&url='+e);
 else if(h==='vimeo.com')o=await json('https://vimeo.com/api/oembed.json?url='+e);
 if(!o.thumbnail_url){try{const r=await get(url,{max:1.5e6});if(/html/.test(r.ct)){m=meta(r.body.toString());if(!/^(vm|vt)\./.test(h)&&h!=='tiktok.com')url=r.url}}catch{}}
 const img=o.thumbnail_url||m['og:image:secure_url']||m['og:image']||m['twitter:image'];let thumb='';
 if(img)try{const r=await get(new URL(img,url).href,{max:5e6,type:'image'});thumb=`data:${r.ct};base64,${r.body.toString('base64')}`}catch{}
 return{url,title:cut(o.title||m['og:title']||m['twitter:title']||m.title_),author:cut(o.author_name||m['og:site_name']),about:cut(m['og:description']||m.description),thumb}}
http.createServer(async(q,s)=>{
 const send=(c,t,b)=>{s.writeHead(c,{'content-type':t,'cache-control':'no-store','x-content-type-options':'nosniff'});s.end(b)};
 if(!/^(localhost|127\.0\.0\.1):8765$/.test(q.headers.host||'')||q.method!=='GET')return send(403,'text/plain','No');
 const u=new URL(q.url,'http://localhost');
 if(u.pathname==='/api/preview'){if(q.headers['sec-fetch-site']!=='same-origin')return send(403,'text/plain','No');
  try{return send(200,'application/json',JSON.stringify(await preview(u.searchParams.get('url'))))}catch(e){return send(422,'application/json','{"error":"No preview"}')}}
 if(u.pathname==='/'){const page=await readFile(new URL('creative-workspace.html',ROOT),'utf8');return send(200,'text/html; charset=utf-8','<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0}[hidden]{display:none!important}</style></head><body>'+page+'</body></html>')}
 send(404,'text/plain','Not found')}).listen(PORT,'127.0.0.1');
