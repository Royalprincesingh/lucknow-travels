import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import validation from './validation.cjs';
export const {validate}=validation;
export const statuses=['Pending','Contacted','Confirmed','Completed','Cancelled'];
const DATA=path.resolve(process.env.DATA_DIR||path.join(process.cwd(),'data')),DB=path.join(DATA,'enquiries.json');
export function read(){if(!fs.existsSync(DB))return [];return JSON.parse(fs.readFileSync(DB,'utf8'))}
export function write(rows){fs.mkdirSync(DATA,{recursive:true,mode:0o700});const tmp=DB+'.'+crypto.randomUUID()+'.tmp';fs.writeFileSync(tmp,JSON.stringify(rows,null,2),{mode:0o600});fs.renameSync(tmp,DB)}
export function createEnquiry(data){const rows=read(),r={...data,id:crypto.randomUUID(),status:'Pending',createdAt:new Date().toISOString()};rows.push(r);write(rows);return r}
export function updateStatus(id,status){const rows=read(),r=rows.find(x=>x.id===id);if(!r)return false;r.status=status;r.updatedAt=new Date().toISOString();write(rows);return true}
