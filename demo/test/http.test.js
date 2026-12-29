import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildApp} from '../server/index.js';
import {MemoryStore} from '../server/store.js';
function client(base){
 let cookie='',csrf='';
 return async(path,method='GET',data,token=csrf)=>{
 const r=await fetch(base+path,{method,redirect:'manual',headers:{cookie,...(data?{'Content-Type':'application/json','X-CSRF-Token':token}:{})},...(data?{body:JSON.stringify(data)}:{})});
 if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];const body=await r.json();if(body.csrf)csrf=body.csrf;return {status:r.status,body};};
}
test('private API, demo logins, CSRF, student/teacher roles and isolation',async()=>{
 const app=buildApp({store:new MemoryStore(),secret:'a'.repeat(64)});const server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
 try{
 const base='http://127.0.0.1:'+server.address().port+'/fichavet/api',a=client(base),b=client(base);
 assert.equal((await a('/state')).status,401);await a('/session');
 assert.equal((await a('/login','POST',{username:'alumno',password:'alumno'},'bad')).status,403);
 assert.equal((await a('/login','POST',{username:'alumno',password:'bad'})).status,401);
 assert.equal((await a('/login','POST',{username:'alumno',password:'alumno'})).status,200);
 const st=(await a('/state')).body;
 const e=(await a('/encounters','POST',{patientId:st.patients[0].id,reason:'HTTP test'})).body;
 assert.equal((await a('/encounters/'+e.id,'PATCH',{observations:'Test'})).status,400);
 assert.equal((await a('/encounters/'+e.id+'/start','POST',{box:'Box 1'})).status,200);
 assert.equal((await a('/encounters/'+e.id,'PATCH',{observations:'Test'})).status,200);
 assert.equal((await a('/encounters/'+e.id+'/review','POST',{action:'submit'})).status,200);
 assert.equal((await a('/encounters/'+e.id+'/review','POST',{action:'approve'})).status,403);
 await b('/session');await b('/login','POST',{username:'docente',password:'docente'});
 assert.equal((await b('/encounters/'+e.id+'/review','POST',{action:'approve'})).status,404);
 assert.equal((await a('/login','POST',{username:'docente',password:'docente'})).status,200);
 assert.equal((await a('/encounters/'+e.id+'/review','POST',{action:'approve',comment:'Bien'})).body.status,'Validada');
 assert.match((await a('/assistant','POST',{question:'calculame dosis'})).body.answer,/No calculo dosis/);
 }finally{server.closeAllConnections();await new Promise(r=>server.close(r))}
});
