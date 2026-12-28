import session from 'express-session';
import {MongoClient} from 'mongodb';
import {seed, DomainError} from './domain.js';
const clone=v=>structuredClone(v);
const expiry=()=>new Date(Date.now()+86400000);
export class MemoryStore{
  constructor(){this.map=new Map();this.queue=Promise.resolve();}
  async init(){}
  async transact(id,fn){
    const job=this.queue.then(async()=>{const state=clone(this.map.get(id)||seed());const result=await fn(state);this.map.set(id,state);return clone(result)});this.queue=job.catch(()=>{});return job;
  }
}
export class MongoStore{
  constructor(client,db){this.client=client;this.workspaces=db.collection('demo_workspaces');this.sessions=db.collection('demo_sessions');}
  async init(){
    await this.workspaces.createIndex({expiresAt:1},{expireAfterSeconds:0});
    await this.sessions.createIndex({expiresAt:1},{expireAfterSeconds:0});
  }
  async transact(id,fn){
    try{await this.workspaces.updateOne({_id:id},{$setOnInsert:{data:seed(),revision:0,expiresAt:expiry()}},{upsert:true});}catch(e){if(e.code!==11000)throw e;}
    for(let i=0;i<6;i++){
      const cur=await this.workspaces.findOne({_id:id});if(!cur)throw new DomainError('El espacio expiró; reinicia la demo.',409);
      const data=clone(cur.data),out=await fn(data);
      const result=await this.workspaces.updateOne({_id:id,revision:cur.revision},{$set:{data,expiresAt:expiry()},$inc:{revision:1}});
      if(result.matchedCount===1)return clone(out);
    }
    throw new DomainError('Otro cambio está en curso. Intenta nuevamente.',409);
  }
}
export class MongoSessionStore extends session.Store{
  constructor(collection){super();this.collection=collection;}
  expiration(data){return data.cookie?.expires?new Date(data.cookie.expires):expiry();}
  get(id,cb){this.collection.findOne({_id:id,expiresAt:{$gt:new Date()}}).then(v=>cb(null,v?.data||null),cb);}
  set(id,data,cb){this.collection.updateOne({_id:id},{$set:{data,expiresAt:this.expiration(data)}},{upsert:true}).then(()=>cb?.(),cb);}
  touch(id,data,cb){this.collection.updateOne({_id:id},{$set:{expiresAt:this.expiration(data)}}).then(()=>cb?.(),cb);}
  destroy(id,cb){this.collection.deleteOne({_id:id}).then(()=>cb?.(),cb);}
}
export async function createStore(env=process.env){
  if(env.DEMO_MEMORY==='1'){if(env.NODE_ENV==='production')throw Error('Memory store disabled in production');return new MemoryStore();}
  for(const k of ['MONGO_HOST','MONGO_DB','MONGO_USER','MONGO_PASSWORD'])if(!env[k])throw Error('Missing '+k);
  const uri='mongodb://'+encodeURIComponent(env.MONGO_USER)+':'+encodeURIComponent(env.MONGO_PASSWORD)+'@'+env.MONGO_HOST+':27017/'+encodeURIComponent(env.MONGO_DB)+'?authSource='+encodeURIComponent(env.MONGO_DB);
  const client=new MongoClient(uri,{serverSelectionTimeoutMS:8000,maxPoolSize:10});await client.connect();
  const store=new MongoStore(client,client.db(env.MONGO_DB));await store.init();return store;
}
