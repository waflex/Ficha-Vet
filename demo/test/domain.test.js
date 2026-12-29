import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as d from '../server/domain.js';
import {MemoryStore} from '../server/store.js';
test('academic workflow locks pending and validated records and requires teacher review',()=>{
  const s=d.seed();const e=d.createEncounter(s,'student',{patientId:s.patients[0].id,reason:'Fictitious'});
  d.startEncounter(s,'student',e.id,{box:'Box 1'});d.saveEncounter(s,'student',e.id,{observations:'Dato observado',weight:5,temperature:38,notes:'Práctica'});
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
  d.startEncounter(s,'student',e.id,{box:'Box 1'});assert.throws(()=>d.saveEncounter(s,'student',e.id,{weight:-1}),/rango/);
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
test('SOAP fields persist and protect previous records, without invented measurements',()=>{
  const s=d.seed();const p=s.patients[0];const e=d.createEncounter(s,'student',{patientId:p.id,reason:'Caso ficticio'});
  assert.equal(e.heartRate,null);assert.equal(e.respiratoryRate,null);assert.equal(e.subjective,'');
  d.startEncounter(s,'student',e.id,{box:'Box 1'});d.saveEncounter(s,'student',e.id,{subjective:'Antecedentes de ejemplo',observations:'Hallazgos registrados',weight:'6.2',heartRate:'80',respiratoryRate:'20',bodyCondition:'Escala registrada por alumno',assessment:'Hipótesis para discutir',planTests:'Exámenes a discutir',planProcedures:'Registro de práctica',planFollowUp:'Control por definir',notes:'Duda para docente'});
  assert.equal(e.heartRate,80);assert.equal(e.respiratoryRate,20);assert.equal(e.planFollowUp,'Control por definir');
  d.saveEncounter(s,'student',e.id,{notes:'Otra duda'});assert.equal(e.weight,6.2);assert.equal(e.subjective,'Antecedentes de ejemplo');
  d.saveEncounter(s,'student',e.id,{heartRate:''});assert.equal(e.heartRate,null);
  assert.throws(()=>d.saveEncounter(s,'student',e.id,{respiratoryRate:'texto'}),/rango|válido/);
  const legacy={...e};delete legacy.assessment;delete legacy.heartRate;
  const i=s.encounters.findIndex(x=>x.id===e.id);s.encounters[i]=legacy;
  d.saveEncounter(s,'student',legacy.id,{assessment:'Nueva hipótesis académica',notes:'Legacy compatible'});
  assert.equal(legacy.assessment,'Nueva hipótesis académica');assert.equal(legacy.observations,'Hallazgos registrados');
});

test('integrated intake, explicit attention and separately recorded results',async()=>{
 const store=new MemoryStore();const initial=await store.transact('intake',s=>s.patients.length);
 const newPatient={name:'Loki ficticio',species:'Canino',age:'4 años',sex:'Macho',guardianName:'Tutor ficticio'};
 await assert.rejects(store.transact('intake',s=>d.createEncounter(s,'student',{reason:'',newPatient})),/Motivo/);
 assert.equal(await store.transact('intake',s=>s.patients.length),initial);
 const e=await store.transact('intake',s=>d.createEncounter(s,'student',{reason:'Ejercicio académico',newPatient}));
 assert.equal(e.status,'En espera');
 assert.equal(await store.transact('intake',s=>d.patient(s,e.patientId).name),'Loki ficticio');
 await assert.rejects(store.transact('intake',s=>d.saveEncounter(s,'student',e.id,{observations:'Observación'})),/todavía no se inicia/);
 await assert.rejects(store.transact('intake',s=>d.startEncounter(s,'admin',e.id,{box:'Box 1'})),/permiso/);
 await store.transact('intake',s=>d.startEncounter(s,'student',e.id,{box:'Box 1'}));
 await assert.rejects(store.transact('intake',s=>d.addExamResult(s,'student',e.id,{name:'Ejemplo',result:'Ejemplo'})),/primero/);
 await store.transact('intake',s=>d.saveEncounter(s,'student',e.id,{observations:'Registro académico',planTests:'Examen de ejemplo'}));
 const result=await store.transact('intake',s=>d.addExamResult(s,'student',e.id,{name:'Examen de ejemplo',result:'Informe ficticio'}));
 assert.equal(result.result,'Informe ficticio');
 await store.transact('intake',s=>d.review(s,'student',e.id,'submit'));
 await assert.rejects(store.transact('intake',s=>d.addExamResult(s,'student',e.id,{name:'Otro',result:'No editable'})),/bloqueada/);
});

test('box allocation prevents simultaneous occupancy and frees the box on review',()=>{
 const s=d.seed(),first=d.createEncounter(s,'student',{patientId:s.patients[0].id,reason:'Práctica'}),second=d.createEncounter(s,'student',{patientId:s.patients[1].id,reason:'Práctica'});
 assert.throws(()=>d.startEncounter(s,'student',first.id),/Selecciona un box/);
 d.startEncounter(s,'student',first.id,{box:'Box 1'});
 assert.equal(first.student,d.people.student.name);assert.equal(first.supervisor,d.people.teacher.name);
 assert.throws(()=>d.startEncounter(s,'teacher',second.id,{box:'Box 1'}),/ocupado/);
 d.saveEncounter(s,'student',first.id,{observations:'Observación'});d.review(s,'student',first.id,'submit');
 d.startEncounter(s,'student',second.id,{box:'Box 1'});assert.equal(second.box,'Box 1');
 d.review(s,'teacher',first.id,'return','Ajustar');d.saveEncounter(s,'student',first.id,{notes:'Ajuste'});assert.equal(first.status,'Devuelta');
});

test('exam categories and linked follow-up appointments preserve roles and patient identity',()=>{
 const s=d.seed();const e=d.createEncounter(s,'student',{patientId:s.patients[0].id,reason:'Ejercicio'});
 assert.throws(()=>d.scheduleEncounterControl(s,'student',e.id,{date:'2027-01-05T09:30',reason:'Control'}),/etapa/);
 d.startEncounter(s,'student',e.id,{box:'Box 1'});
 assert.throws(()=>d.saveEncounter(s,'student',e.id,{planExamType:'Otro'}),/tipo de examen/);
 d.saveEncounter(s,'student',e.id,{observations:'Ejemplo',planExamType:'Detallado',planTests:'Examen ficticio'});
 assert.equal(d.addExamResult(s,'student',e.id,{name:'Examen ficticio',result:'Informe ficticio',type:'Detallado'}).type,'Detallado');
 const a=d.scheduleEncounterControl(s,'student',e.id,{patientId:s.patients[1].id,date:'2027-01-05T09:30',reason:'Control'});
 assert.equal(a.patientId,e.patientId);assert.equal(a.encounterId,e.id);
 assert.throws(()=>d.scheduleEncounterControl(s,'student',e.id,{date:a.date,reason:'Duplicado'}),/ya tiene/);
 d.review(s,'student',e.id,'submit');assert.throws(()=>d.scheduleEncounterControl(s,'student',e.id,{date:'2027-01-06T10:00',reason:'Otro'}),/etapa/);
 assert.equal(d.scheduleEncounterControl(s,'teacher',e.id,{date:'2027-01-06T10:00',reason:'Seguimiento docente'}).encounterId,e.id);
});
