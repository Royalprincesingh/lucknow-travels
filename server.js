'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const ROOT=__dirname,DATA=path.join(ROOT,'data'),DB=path.join(DATA,'enquiries.json');
const statuses=['Pending','Contacted','Confirmed','Completed','Cancelled'];
const sessions=new Map(),attempts=new Map();
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.ico':'image/x-icon'};
function validate(x,now=new Date()){
 if(!x||typeof x!=='object')throw Error('Invalid enquiry');
 const o={};for(const k of ['trip','pickup','drop','date','time','vehicle','name','phone']){if(typeof x[k]!=='string'||!x[k].trim()||x[k].length>120)throw Error('Invalid '+k);o[k]=x[k].trim()}
 if(!['Local','Round trip','Airport','One way'].includes(o.trip))throw Error('Invalid trip');
 if(!/^[0-9+() -]{10,16}$/.test(o.phone)||o.phone.replace(/\D/g,'').length<10)throw Error('Invalid phone');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(o.date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(o.time))throw Error('Invalid date or time');
 const d=new Date(o.date+'T'+o.time+':00+05:30');if(!Number.isFinite(+d)||d<=now)throw Error('Pickup must be in the future');
 if(o.trip==='Round trip'){if(typeof x.returnDate!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x.returnDate)||x.returnDate<o.date||!Number.isFinite(+new Date(x.returnDate+'T00:00:00+05:30')))throw Error('Invalid return date');o.returnDate=x.returnDate}
 return o;
}
function read(){if(!fs.existsSync(DB))return [];return JSON.parse(fs.readFileSync(DB,'utf8'))}
function write(rows){fs.mkdirSync(DATA,{recursive:true,mode:0o700});const tmp=DB+'.tmp';fs.writeFileSync(tmp,JSON.stringify(rows,null,2),{mode:0o600});fs.renameSync(tmp,DB)}
function json(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
async function body(req){let n=0,parts=[];for await(const b of req){n+=b.length;if(n>16384)throw Error('Request too large');parts.push(b)}return JSON.parse(Buffer.concat(parts).toString())}
function session(req){const token=(req.headers.cookie||'').match(/(?:^|;\s*)lt_session=([a-f0-9]{64})(?:;|$)/)?.[1];const exp=sessions.get(token);if(!exp||exp<Date.now()){sessions.delete(token);return null}return token}
function cookie(value,age){return 'lt_session='+value+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+age+(process.env.SECURE_COOKIES==='1'?'; Secure':'')}
function throttle(req,key,max){const now=Date.now();for(const [k,v] of attempts)if(v.until<=now)attempts.delete(k);const id=key+':'+req.socket.remoteAddress;const v=attempts.get(id)||{until:now+60000,n:0};v.n++;attempts.set(id,v);return v.n<=max}
function equal(a,b){return crypto.timingSafeEqual(crypto.createHash('sha256').update(a).digest(),crypto.createHash('sha256').update(b).digest())}
function handler(req,res){res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");return run(req,res).catch(err=>{if(!res.headersSent)json(res,500,{error:'Server error'});else res.end();console.error(err.message)})}
async function run(req,res){
 const u=new URL(req.url,'http://localhost'),p=u.pathname,m=req.method;
 if(p.startsWith('/api/')&&m!=='GET'){if(req.headers['sec-fetch-site']==='cross-site')return json(res,403,{error:'Cross-site request denied'});if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return json(res,415,{error:'JSON required'})}
 if(p==='/api/health'&&m==='GET')return json(res,200,{status:'ok'});
 if(p==='/api/enquiries'&&m==='POST'){if(!throttle(req,'quote',20))return json(res,429,{error:'Try again later'});let data;try{data=validate(await body(req))}catch(e){return json(res,400,{error:e.message})}const rows=read(),record={...data,id:crypto.randomUUID(),status:'Pending',createdAt:new Date().toISOString()};rows.push(record);write(rows);return json(res,201,{id:record.id,status:record.status})}
 if(p==='/api/admin/login'&&m==='POST'){if(!throttle(req,'login',5))return json(res,429,{error:'Try again later'});if(!process.env.ADMIN_PASSWORD||process.env.ADMIN_PASSWORD.length<16)return json(res,503,{error:'Admin password is not configured'});let b;try{b=await body(req)}catch{return json(res,400,{error:'Invalid request'})}if(typeof b?.password!=='string'||!equal(b.password,process.env.ADMIN_PASSWORD))return json(res,401,{error:'Invalid password'});for(const [k,v] of sessions)if(v<Date.now())sessions.delete(k);const token=crypto.randomBytes(32).toString('hex');sessions.set(token,Date.now()+8*3600000);res.setHeader('Set-Cookie',cookie(token,28800));return json(res,200,{ok:true})}
 if(p.startsWith('/api/admin/')){const token=session(req);if(!token)return json(res,401,{error:'Login required'});if(p==='/api/admin/logout'&&m==='POST'){sessions.delete(token);res.setHeader('Set-Cookie',cookie('',0));return json(res,200,{ok:true})}if(p==='/api/admin/enquiries'&&m==='GET')return json(res,200,{rows:read().reverse()});const match=p.match(/^\/api\/admin\/enquiries\/([a-f0-9-]+)$/);if(match&&m==='PATCH'){let b;try{b=await body(req)}catch{return json(res,400,{error:'Invalid request'})}if(!statuses.includes(b?.status))return json(res,400,{error:'Invalid status'});const rows=read(),r=rows.find(x=>x.id===match[1]);if(!r)return json(res,404,{error:'Not found'});r.status=b.status;r.updatedAt=new Date().toISOString();write(rows);return json(res,200,{ok:true})}return json(res,404,{error:'Not found'})}
 if(p.startsWith('/api/'))return json(res,404,{error:'Not found'});
 if(m!=='GET'&&m!=='HEAD')return json(res,405,{error:'Method not allowed'});
 const relative=p==='/'?'index.html':p.slice(1);if(!/^(?:[a-z0-9-]+\.html|(?:app|config|pages|admin)\.js|(?:style|pages)\.css|assets\/[a-z0-9-]+\.(?:svg|webp|png|jpg|ico))$/.test(relative))return json(res,404,{error:'Not found'});
 const file=path.join(ROOT,relative);if(!fs.existsSync(file)||!fs.statSync(file).isFile())return json(res,404,{error:'Not found'});res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache'});if(m==='HEAD')return res.end();fs.createReadStream(file).pipe(res)
}
if(require.main===module)http.createServer(handler).listen(Number(process.env.PORT||8080),process.env.HOST||'127.0.0.1',()=>console.log('Lucknow Travel server started'));
module.exports={validate,handler};