import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as d from '../server/domain.js';
import {MemoryStore} from '../server/store.js';
test('academic workflow locks pending and validated records and requires teacher review',()=>{
  const s=d.seed();const e=d.createEncounter(s,'student',{patientId:s.patients[0].id,reason:'Fictitious'});
  d.saveEncounter(s,'student',e.id,{observations:'Dato observado',weight:5,temperature:38,notes:'Práctica'});
  d.addMedication(s,'student',e.id,{name:'Medicamento de referencia',instruction:'Indicación del docente',note:'Borrador'});
  d.review(s,'student',e.id,'submit');assert.equal(e.status,'Pendiente de revisión');
  assert.throws(()=>d.saveEncounter(s,'student',e.id,{observations:'Cambio'}),/bloqueada/);
  assert.throws(()=>d.review(s,'student',e.id,'approve'),/permiso/);
  d.review(s,'teacher',e.id,'return','Completar observaciones');
  d.saveEncounter(s,'student',e.id,{observations:'Observación completada'});
  d.review(s,'student',e.id,'submit');d.review(s,'teacher',e.id,'approve','Revisada');
  assert.equal(e.status,'Validada');assert.equal(e.medications[0].status,'Revisado académicamente');
  assert.throws(()=>d.addMedication(s,'student',e.id,{name:'Otro'}),/bloqueada/);
});
test('authorization and validation',()=>{
  const s=d.seed();assert.throws(()=>d.createEncounter(s,'admin',{patientId:s.patients[0].id,reason:'No'}),/permiso/);
  assert.throws(()=>d.createEncounter(s,'student',{patientId:'no-existe',reason:'No'}),/no encontrado/);
  const e=d.createEncounter(s,'student',{patientId:s.patients[0].id,reason:'No'});
  assert.throws(()=>d.saveEncounter(s,'student',e.id,{weight:-1}),/rango/);
  assert.throws(()=>d.addAppointment(s,'student',{patientId:s.patients[0].id,date:'not-a-date',reason:'No'}),/no válida/);
});
test('assistant avoids prescribing and escalates urgent scenarios',()=>{
  assert.match(d.assistant('Dosis mg/kg para un perro'),/No calculo dosis/);
  assert.match(d.assistant('Mi gato no respira'),/servicio veterinario/);
  assert.match(d.assistant('¿Cómo documento la anamnesis?'),/docente responsable/);
});
test('visitor state is isolated; mutation rollback on exceptions',async()=>{
  const store=new MemoryStore();const [a,b]=await Promise.all([store.transact('a',s=>s.patients.length),store.transact('b',s=>s.patients.length)]);assert.equal(a,b);
  await assert.rejects(store.transact('a',s=>{s.patients=[];throw Error('rollback')}));
  assert.equal(await store.transact('a',s=>s.patients.length),a);
  await store.transact('a',s=>d.addPatient(s,'student',{name:'Test',species:'Canino',age:'4',sex:'No registrado',guardianName:'Test'}));
  assert.equal(await store.transact('a',s=>s.patients.length),a+1);
  assert.equal(await store.transact('b',s=>s.patients.length),b);
});
test('microchip optional, leading zeros preserved, exact lookup and uniqueness',()=>{
 const s=d.seed();const luna=d.patientByMicrochip(s,'000 000 000 000 001');assert.equal(luna.name,'Luna');
 assert.equal(d.patientByMicrochip(s,'000000000000099'),null);
 assert.throws(()=>d.addPatient(s,'student',{name:'Duplicate',species:'Canino',age:'4',sex:'Macho',guardianName:'Ficticio',microchip:'000000000000001'}),/asociado/);
 const p=d.addPatient(s,'student',{name:'Test chip',species:'Canino',age:'4',sex:'Macho',guardianName:'Ficticio',microchip:'a1b2c3d4e5'});
 assert.equal(p.microchip,'A1B2C3D4E5');assert.equal(d.patientByMicrochip(s,'a1b2c3d4e5').id,p.id);
 assert.throws(()=>d.setPatientMicrochip(s,'student',p.id,'000000000000002'),/asociado/);
 d.setPatientMicrochip(s,'student',p.id,'');assert.equal(p.microchip,'');
 assert.throws(()=>d.normalizeMicrochip('not a chip'),/Introduce un código/);
});
