import express from 'express';
import session from 'express-session';
import crypto from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import * as domain from './domain.js';
import {createAssistant} from './assistant.js';
import {createStore,MongoSessionStore} from './store.js';
const BASE='/fichavet';
const __dirname=path.dirname(fileURLToPath(import.meta.url));
const dist=path.resolve(__dirname,'../dist');
const profiles={alumno:'student',docente:'teacher',admin:'admin'};
const random=()=>crypto.randomBytes(32).toString('hex');
const wrap=fn=>(req,res,next)=>Promise.resolve().then(()=>fn(req,res)).catch(next);
export function buildApp({store,sessionStore,secret,production=false,serveFrontend=false,assistantAnswer=createAssistant()}){
  if(typeof secret!=='string'||secret.length<32)throw Error('SESSION_SECRET must be at least 32 characters');
  const root=express();root.disable('x-powered-by');
  if(production)root.set('trust proxy',1);
  root.get('/healthz',(req,res)=>res.json({ok:true}));
  const app=express.Router();
  app.use((req,res,next)=>{res.set({'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'strict-origin-when-cross-origin','Content-Security-Policy':"default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'"});next()});
  if(serveFrontend){app.use('/assets',express.static(path.join(dist,'assets'),{maxAge:'1y',immutable:true}));app.use('/brand',express.static(path.join(dist,'brand'),{maxAge:'1h'}));}
  const limits=new Map();
  app.use('/api',(req,res,next)=>{
    const now=Date.now(),key=req.ip;
    if(limits.size>10000)for(const [ip,v] of limits)if(v.until<now)limits.delete(ip);
    const old=limits.get(key);if(!old&&limits.size>=10000)return res.status(429).json({error:'Intenta más tarde.'});
    const v=(!old||old.until<now)?{count:0,until:now+60000}:old;limits.set(key,v);
    if(++v.count>120)return res.status(429).json({error:'Demasiadas solicitudes. Intenta en un minuto.'});next();
  });
  app.use('/api',express.json({limit:'24kb'}));
  app.use('/api',session({name:'fichavet_demo',secret,store:sessionStore,resave:false,saveUninitialized:false,cookie:{httpOnly:true,secure:production,sameSite:'lax',path:BASE,maxAge:86400000}}));
  app.use('/api',(req,res,next)=>{
    res.set('Cache-Control','no-store');
    req.session.workspace ||= crypto.randomUUID(); req.session.csrf ||= random();
    if(['POST','PUT','PATCH','DELETE'].includes(req.method)&&req.get('X-CSRF-Token')!==req.session.csrf)return res.status(403).json({error:'Sesión no válida. Recarga la página.'});
    next();
  });
  app.get('/api/session',(req,res)=>res.json({role:req.session.role||null,user:domain.people[req.session.role]||null,csrf:req.session.csrf}));
  app.post('/api/login',wrap(async(req,res)=>{
    const username=String(req.body.username||'');
    if(!Object.hasOwn(profiles,username)||req.body.password!==username)return res.status(401).json({error:'Credenciales de ejemplo incorrectas.'});
    const workspace=req.session.workspace;
    await new Promise((resolve,reject)=>req.session.regenerate(e=>e?reject(e):resolve()));
    req.session.role=profiles[username];req.session.workspace=workspace;req.session.csrf=random();
    await new Promise((resolve,reject)=>req.session.save(e=>e?reject(e):resolve()));
    res.json({role:req.session.role,user:domain.people[req.session.role],csrf:req.session.csrf});
  }));
  app.use('/api',(req,res,next)=>{if(!req.session.role)return res.status(401).json({error:'Ingresa a la demostración.'});next()});
  const transact=(req,fn)=>store.transact(req.session.workspace,fn);
  app.get('/api/state',wrap(async(req,res)=>res.json(await transact(req,s=>s))));
  app.post('/api/patients',wrap(async(req,res)=>res.status(201).json(await transact(req,s=>domain.addPatient(s,req.session.role,req.body)))));
  app.get('/api/patients/by-chip/:chip',wrap(async(req,res)=>res.json(await transact(req,s=>domain.patientByMicrochip(s,req.params.chip)))));
  app.patch('/api/patients/:id/microchip',wrap(async(req,res)=>res.json(await transact(req,s=>domain.setPatientMicrochip(s,req.session.role,req.params.id,req.body.microchip)))));

  app.post('/api/encounters',wrap(async(req,res)=>res.status(201).json(await transact(req,s=>domain.createEncounter(s,req.session.role,req.body)))));
  app.post('/api/encounters/:id/start',wrap(async(req,res)=>res.json(await transact(req,s=>domain.startEncounter(s,req.session.role,req.params.id,req.body)))));
  app.post('/api/encounters/:id/control',wrap(async(req,res)=>res.status(201).json(await transact(req,s=>domain.scheduleEncounterControl(s,req.session.role,req.params.id,req.body)))));
  app.post('/api/encounters/:id/exam-results',wrap(async(req,res)=>res.status(201).json(await transact(req,s=>domain.addExamResult(s,req.session.role,req.params.id,req.body)))));
  app.patch('/api/encounters/:id',wrap(async(req,res)=>res.json(await transact(req,s=>domain.saveEncounter(s,req.session.role,req.params.id,req.body)))));
  app.post('/api/encounters/:id/medication',wrap(async(req,res)=>res.status(201).json(await transact(req,s=>domain.addMedication(s,req.session.role,req.params.id,req.body)))));
  app.post('/api/encounters/:id/review',wrap(async(req,res)=>res.json(await transact(req,s=>domain.review(s,req.session.role,req.params.id,req.body.action,req.body.comment)))));
  app.post('/api/appointments',wrap(async(req,res)=>res.status(201).json(await transact(req,s=>domain.addAppointment(s,req.session.role,req.body)))));
  app.patch('/api/appointments/:id',wrap(async(req,res)=>res.json(await transact(req,s=>domain.updateAppointment(s,req.session.role,req.params.id,req.body.status)))));
  app.post('/api/assistant',wrap(async(req,res)=>res.json(await assistantAnswer(req.body.question))));
  app.post('/api/reset',wrap(async(req,res)=>{
    req.session.workspace=crypto.randomUUID();await new Promise((r,j)=>req.session.save(e=>e?j(e):r()));res.json({ok:true});
  }));
  app.use('/api',(req,res)=>res.status(404).json({error:'Ruta no encontrada.'}));
  if(serveFrontend)app.get('*',(req,res)=>{res.set('Cache-Control','no-store');res.sendFile(path.join(dist,'index.html'))});
  app.use((err,req,res,next)=>{if(err instanceof domain.DomainError)return res.status(err.status).json({error:err.message});if(err.type==='entity.parse.failed')return res.status(400).json({error:'Datos no válidos.'});console.error('FichaVet demo:',err.code||err.name);res.status(500).json({error:'Error temporal; vuelve a intentar.'})});
  root.get(BASE,(req,res,next)=>req.path===BASE?res.redirect(301,BASE+'/'):next());
  root.use(BASE,app);return root;
}
async function start(){
  const store=await createStore();
  const production=process.env.NODE_ENV==='production';
  const secret=process.env.SESSION_SECRET||(!production?random():'');
  const app=buildApp({store,secret,sessionStore:production?new MongoSessionStore(store.sessions):undefined,production,serveFrontend:process.env.SERVE_FRONTEND==='1'||production});
  app.listen(Number(process.env.PORT||4020),'0.0.0.0',()=>console.log('FichaVet academic demo ready'));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))start().catch(err=>{console.error(err.message);process.exitCode=1});
