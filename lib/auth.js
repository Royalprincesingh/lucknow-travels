import crypto from 'node:crypto';
const state=globalThis.__ltState||(globalThis.__ltState={sessions:new Map(),attempts:new Map()});
export function throttle(req,key,max){const now=Date.now();for(const [k,v] of state.attempts)if(v.until<=now)state.attempts.delete(k);const ip=process.env.TRUST_PROXY==='1'?(req.headers.get('x-forwarded-for')||'').split(',')[0].trim()||'unknown':'local';const id=key+':'+ip;const v=state.attempts.get(id)||{until:now+60000,n:0};v.n++;state.attempts.set(id,v);return v.n<=max}
export function passwordMatches(password){const configured=process.env.ADMIN_PASSWORD;if(!configured||configured.length<16)return false;if(typeof password!=='string'||password.length>4096)return false;return crypto.timingSafeEqual(crypto.createHash('sha256').update(password).digest(),crypto.createHash('sha256').update(configured).digest())}
export function login(){const now=Date.now();for(const [k,v] of state.sessions)if(v<=now)state.sessions.delete(k);const token=crypto.randomBytes(32).toString('hex');state.sessions.set(token,now+8*3600000);return token}
export function session(req){const token=req.cookies.get('lt_session')?.value;const exp=state.sessions.get(token);if(!exp||exp<=Date.now()){state.sessions.delete(token);return null}return token}
export function logout(token){state.sessions.delete(token)}
export function cookieOptions(age=28800){return {httpOnly:true,sameSite:'strict',secure:process.env.SECURE_COOKIES==='1',path:'/',maxAge:age}}
