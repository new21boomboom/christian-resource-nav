import {DatabaseSync} from 'node:sqlite';
import {spawn,execFileSync} from 'node:child_process';
import {mkdtempSync,copyFileSync,rmSync} from 'node:fs';
import {randomBytes,scryptSync} from 'node:crypto';
import {setTimeout as sleep} from 'node:timers/promises';
import assert from 'node:assert/strict';
const dir=mkdtempSync('/tmp/gm-check-');
copyFileSync(process.argv[2],dir+'/live.sqlite');
const db=new DatabaseSync(dir+'/live.sqlite');
const salt=randomBytes(16),password=randomBytes(32).toString("base64url");
db.prepare("UPDATE admins SET username='testing',password_hash=?").run(['scrypt',salt.toString("base64url"),scryptSync(password,salt,64).toString("base64url")].join('$'));
const env={...process.env,DATA_DIR:dir,PORT:"3097",PUBLIC_ORIGIN:"https://staging.example.com",SESSION_SECRET:randomBytes(32).toString("hex"),ADMIN_PASSWORD_PEPPER:randomBytes(32).toString("base64url")};
const child=spawn(process.execPath,['server.cjs','serve'],{env,stdio:'inherit'});
try{
 await sleep(800);
 const api=(path,method='GET',body,headers={})=>fetch('http://127.0.0.1:3097/api/'+path,{method,headers:{'CF-Connecting-IP':'192.0.2.8',Origin:env.PUBLIC_ORIGIN,'Content-Type':'application/json',...headers},body:body?JSON.stringify(body):undefined});
 const credentials={username:'testing',password};
 assert.equal((await api('admin/auth/login','POST',credentials,{Origin:'https://example.com'})).status,403);
 const r=await api('admin/auth/login','POST',credentials);
 assert.equal(r.status,200);
 const cookie=r.headers.get('set-cookie').split(';')[0];
 assert.equal((await api('admin/comments','GET',null,{cookie})).status,200)
 assert.equal((await api('admin/comments')).status,401)
 console.log('Isolated login, origin, admin session OK');
 const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jMioAAAAASUVORK5CYII=','base64');
 const upload=(name,bytes,headers={cookie})=>{
  const body=new FormData();
  body.set('file',new Blob([bytes],{type:'image/png'}),name);
  return fetch('http://127.0.0.1:3097/api/admin/upload',{method:'POST',headers:{'CF-Connecting-IP':'192.0.2.8',Origin:env.PUBLIC_ORIGIN,...headers},body});
 };
 assert.equal((await upload('logo.png',png,{})).status,401);
 const paths=new Set();
 for(const name of ['logo.png','resource.png']){
  const result=await upload(name,png);
  assert.equal(result.status,201);
  const {data}=await result.json();
  paths.add(data.path);
  const image=await api(data.path.slice('/api/'.length));
  assert.equal(image.headers.get('content-type'),'image/png');
  assert.deepEqual(Buffer.from(await image.arrayBuffer()),png);
 }
 assert.equal(paths.size,2);
 const oversized=await upload('large.png',Buffer.alloc(2*1024*1024+1));
 assert.equal(oversized.status,400);
 assert.equal((await oversized.json()).error.code,'FILE_TOO_LARGE');
 console.log('Isolated logo and resource image uploads, downloads and size limit OK');
 for(const path of ['v1/suggestions','v1/sites/youversion-bible/comments']){
 const c=await api(path+'/challenge');assert.equal(c.status,200);
 const {data}=await c.json();assert(data.image.startsWith('data:image/png;base64,'));
 const r=await api(path,'POST',{name:'test',body:'test',url:'https://example.org/',challengeToken:data.token,challengeAnswer:'invalid'});
 assert.equal(r.status,400);
 console.log(path, 'challenge and rejection OK')
 }
 const rows=db.prepare('SELECT slug FROM sites WHERE published=1 AND deleted_at IS NULL').all()
 let missing=0
 for(const {slug} of rows){
 const res=await api('v1/sites/'+slug+'?fresh=1');if(res.status!==200)missing++;await res.arrayBuffer()
 }
 console.log('API resources',rows.length,'missing',missing);
 assert.equal(missing,0)
 execFileSync(process.execPath,['server.cjs','probe-check'],{env,stdio:'inherit'});
} finally{ child.kill();db.close();rmSync(dir,{recursive:true,force:true}) }
