import { randomUUID } from 'node:crypto';
export class DomainError extends Error { constructor(message,status=400){super(message);this.status=status;} }
export const people={student:{name:'Sofía Morales',role:'Alumno'},teacher:{name:'Gabriel Soto',role:'Docente'},admin:{name:'Alex Rivera',role:'Administrador'}};
export const boxes=['Box 1','Box 2','Box 3'];
export const examTypes=['Simple','Detallado'];
const fail=(message,status)=>{throw new DomainError(message,status)};
const now=()=>new Date().toISOString();
function str(value,label,max=500,optional=false){
  if(value==null&&optional)return '';
  if(typeof value!=='string'||value.trim().length>max||(!optional&&!value.trim()))fail(label+' no válido.');
  return value.trim();
}
function number(value,label,min,max){
  if(value===''||value==null)return null;
  if(typeof value!=='number'&&typeof value!=='string')fail(label+' no válido.');
  const n=Number(value);if(!Number.isFinite(n)||n<min||n>max)fail(label+' fuera del rango de registro.');return n;
}
function date(value,label){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2})?$/.test(value)||!Number.isFinite(Date.parse(value)))fail(label+' no válida.');return value;}
function hasRole(role,allowed){if(!allowed.includes(role))fail('No tienes permiso para esta acción.',403)}
const find=(list,id,label)=>{const val=list.find(v=>v.id===id);if(!val)fail(label+' no encontrado.',404);return val};
export const patient=(s,id)=>find(s.patients,id,'Paciente');
export function normalizeMicrochip(value){
  if(value==null||value==='')return '';
  if(typeof value!=='string'||value.length>60)fail('El microchip debe ser un identificador de texto.');
  const chip=value.trim().replace(/[ -]/g,'').toUpperCase();
  if(!chip)return '';
  if(!/^\d{15}$/.test(chip)&&!/^[0-9A-F]{9,14}$/.test(chip))fail('Introduce un código ISO de 15 dígitos o un identificador hexadecimal anterior de 9 a 14 caracteres.');
  return chip;
}
function uniqueChip(s,value,id=null){
  const chip=normalizeMicrochip(value);
  if(chip&&s.patients.some(p=>p.id!==id&&p.microchip===chip))fail('Este microchip ya está asociado a otro paciente.',409);
  return chip;
}
export function setPatientMicrochip(s,role,id,value){
  hasRole(role,['student','teacher','admin']);
  const p=patient(s,id);p.microchip=uniqueChip(s,value,id);p.chipUpdatedAt=now();return p;
}
export function patientByMicrochip(s,value){
  const chip=normalizeMicrochip(value);
  if(!chip)fail('Introduce un microchip para buscar.');
  return s.patients.find(p=>p.microchip===chip)||null;
}
export const encounter=(s,id)=>find(s.encounters,id,'Ficha');
export const appointment=(s,id)=>find(s.appointments,id,'Control');
const next=(s,key,prefix)=>prefix+'-'+String(s[key]++).padStart(4,'0');
const event=(e,role,action,comment='')=>e.history.push({id:randomUUID(),actor:people[role].name,role:people[role].role,action,comment,at:now()});
export function addPatient(s,role,input){
  hasRole(role,['student','teacher','admin']);if(s.patients.length>=120)fail('Límite de pacientes de la demo.');
  if(!['Canino','Felino','Otro'].includes(input.species))fail('Selecciona una especie.');
  const p={id:randomUUID(),code:next(s,'nextPatient','FV'),name:str(input.name,'Nombre de mascota',60),species:input.species,microchip:uniqueChip(s,input.microchip),breed:str(input.breed,'Raza',60,true),age:str(input.age,'Edad',30),sex:str(input.sex,'Sexo',30),history:str(input.history,'Antecedentes',500,true),guardian:{name:str(input.guardianName,'Nombre de tutor',100),email:str(input.guardianEmail,'Correo',100,true),phone:str(input.guardianPhone,'Teléfono',40,true)},createdAt:now()};
  s.patients.unshift(p);return p;
}
export function createEncounter(s,role,input){
  hasRole(role,['student','teacher']);
  if(s.encounters.length>=200)fail('Límite de fichas de la demo.');
  const reason=str(input.reason,'Motivo de consulta',500);
  if(input.patientId&&input.newPatient)fail('Selecciona una mascota existente o registra una nueva, no ambas.');
  const p=input.newPatient&&typeof input.newPatient==='object'&&!Array.isArray(input.newPatient)?addPatient(s,role,input.newPatient):patient(s,input.patientId);
  const e={id:randomUUID(),code:next(s,'nextEncounter','FC'),patientId:p.id,date:now(),student:'',receptionBy:people[role].name,supervisor:null,box:null,status:'En espera',reason,subjective:'',observations:'',weight:null,temperature:null,heartRate:null,respiratoryRate:null,bodyCondition:'',assessment:'',planTests:'',planExamType:'',examResults:[],planProcedures:'',planFollowUp:'',notes:'',medications:[],history:[],review:''};
  event(e,role,'Ingreso a sala de espera');s.encounters.unshift(e);return e;
}
export function startEncounter(s,role,id,input={}){
  hasRole(role,['student','teacher']);const e=encounter(s,id);
  if(e.status!=='En espera'&&!(e.status==='En atención'&&!e.box))fail('La ficha ya tiene atención asignada o no está en espera.');
  if(!boxes.includes(input.box))fail('Selecciona un box de atención.');
  if(s.encounters.some(other=>other.id!==e.id&&other.status==='En atención'&&other.box===input.box))fail('Este box ya está ocupado. Selecciona otro.',409);
  e.box=input.box;e.student=people.student.name;e.supervisor=people.teacher.name;e.attentionStartedAt ||= now();
  e.status='En atención';event(e,role,'Atención iniciada en '+e.box,'Alumno: '+e.student+' · Docente: '+e.supervisor);return e;
}
export function addExamResult(s,role,id,input){
  hasRole(role,['student','teacher']);const e=encounter(s,id);
  if(!['En atención','Devuelta'].includes(e.status))fail('La ficha está bloqueada o todavía no se inicia.');
  if(!e.planTests?.trim())fail('Guarda primero los exámenes propuestos en el plan.');
  const type=input.type||e.planExamType||'';if(type&&!examTypes.includes(type))fail('Selecciona un tipo de examen.');
  const result={id:randomUUID(),type,name:str(input.name,'Examen realizado',100),result:str(input.result,'Resultado recibido',1000),receivedAt:now(),recordedBy:people[role].name};
  e.examResults ||= [];if(e.examResults.length>=30)fail('Límite de resultados de exámenes.');
  e.examResults.push(result);event(e,role,'Resultado de examen registrado',result.name);return result;
}
export function saveEncounter(s,role,id,input){
  hasRole(role,['student','teacher']);const e=encounter(s,id);
  if(!['En atención','Devuelta'].includes(e.status))fail('La ficha está bloqueada o todavía no se inicia la atención.');
  // The SOAP fields are optional for older records and unperformed examinations.
  // Missing input values preserve existing data; explicit empty values mean not recorded.
  const update={};
  if(Object.hasOwn(input,'planExamType')){if(input.planExamType!==''&&!examTypes.includes(input.planExamType))fail('Selecciona un tipo de examen.');update.planExamType=input.planExamType;}
  const textFields={subjective:'Anamnesis',observations:'Hallazgos observados',bodyCondition:'Condición corporal',assessment:'Evaluación académica',planTests:'Exámenes para discusión',planProcedures:'Procedimientos registrados',planFollowUp:'Seguimiento académico',notes:'Notas y dudas'};
  for(const [key,label] of Object.entries(textFields))if(Object.hasOwn(input,key))update[key]=str(input[key],label,key==='bodyCondition'?80:1000,true);
  const numericFields={weight:['Peso registrado',0.01,2000],temperature:['Temperatura registrada',0,50],heartRate:['Frecuencia cardíaca registrada',0,1000],respiratoryRate:['Frecuencia respiratoria registrada',0,1000]};
  // Ranges constrain invalid input only; no interpretation of normal values.
  for(const [key,[label,min,max]] of Object.entries(numericFields))if(Object.hasOwn(input,key))update[key]=number(input[key],label,min,max);
  Object.assign(e,update);
  event(e,role,'Ficha guardada');return e;
}
export function addMedication(s,role,id,input){
  hasRole(role,['student','teacher']);const e=encounter(s,id);
  if(!['En atención','Devuelta'].includes(e.status))fail('La ficha está bloqueada o todavía no se inicia la atención.');
  if(e.medications.length>=30)fail('Límite de registros de medicamento.');
  const m={id:randomUUID(),name:str(input.name,'Medicamento de referencia',100),instruction:str(input.instruction,'Indicación escrita por el docente',200,true),note:str(input.note,'Observación académica',300,true),status:'Borrador académico',createdAt:now()};
  e.medications.push(m);event(e,role,'Registro académico de medicamento agregado');return m;
}
export function review(s,role,id,action,comment=''){
  const e=encounter(s,id);
  if(action==='submit'){
    hasRole(role,['student','teacher']);
    if(!['En atención','Devuelta'].includes(e.status))fail('Guarda la ficha antes de enviarla.');
    if(!e.observations.trim())fail('Registra observaciones antes de enviar.');
    e.status='Pendiente de revisión';event(e,role,'Enviada a revisión');return e;
  }
  hasRole(role,['teacher']);
  if(e.status!=='Pendiente de revisión')fail('La ficha no está pendiente de revisión.');
  e.review=str(comment,'Retroalimentación docente',1000,action==='approve');
  if(action==='approve'){e.status='Validada';for(const m of e.medications)m.status='Revisado académicamente';event(e,role,'Validación académica',e.review);}
  else if(action==='return'){e.status='Devuelta';event(e,role,'Requiere ajustes',e.review);}
  else fail('Acción inválida.');return e;
}
export function addAppointment(s,role,input){
  hasRole(role,['student','teacher']);patient(s,input.patientId);if(s.appointments.length>=200)fail('Límite de controles.');
  const scheduledDate=date(input.date,'Fecha de control');
  if(s.appointments.some(a=>a.patientId===input.patientId&&a.date===scheduledDate&&a.status==='Agendado'))fail('El paciente ya tiene un control agendado a esa fecha y hora.',409);
  const a={id:randomUUID(),patientId:input.patientId,date:scheduledDate,reason:str(input.reason,'Motivo de seguimiento',300),status:'Agendado',createdBy:people[role].name,createdAt:now()};s.appointments.unshift(a);return a;
}
export function scheduleEncounterControl(s,role,id,input){
  hasRole(role,['student','teacher']);const e=encounter(s,id);
  if(!['En atención','Devuelta'].includes(e.status)&&!(role==='teacher'&&['Pendiente de revisión','Validada'].includes(e.status)))fail('No puedes agendar desde esta ficha en su etapa actual.',403);
  const a=addAppointment(s,role,{patientId:e.patientId,date:input.date,reason:input.reason});
  a.encounterId=e.id;return a;
}
export function updateAppointment(s,role,id,status){
  hasRole(role,['student','teacher']);const a=appointment(s,id);if(a.status!=='Agendado'||!['Completado','Cancelado'].includes(status))fail('Cambio de control no válido.');a.status=status;return a;
}
export function seed(){
  const s={patients:[],encounters:[],appointments:[],nextPatient:1001,nextEncounter:2001};
  const data=[
    {name:'Luna',species:'Canino',microchip:'000000000000001',breed:'Mestiza',age:'4 años',sex:'Hembra',history:'Seguimiento académico preventivo.',guardianName:'Camila Pérez (ficticia)',guardianEmail:'camila@example.test',guardianPhone:'No registrado'},
    {name:'Milo',species:'Felino',microchip:'000000000000002',breed:'Doméstico de pelo corto',age:'2 años',sex:'Macho',history:'Registro de antecedentes en simulación.',guardianName:'Diego Rojas (ficticio)',guardianEmail:'diego@example.test',guardianPhone:'No registrado'},
    {name:'Bruno',species:'Canino',breed:'Labrador mestizo',age:'7 años',sex:'Macho',history:'Control de seguimiento didáctico.',guardianName:'Valentina Soto (ficticia)',guardianEmail:'valentina@example.test',guardianPhone:'No registrado'},
    {name:'Nina',species:'Felino',breed:'Mestiza',age:'5 años',sex:'Hembra',history:'Ficha de ejemplo sin antecedentes adicionales.',guardianName:'Martín Vega (ficticio)',guardianEmail:'martin@example.test',guardianPhone:'No registrado'}
  ];
  const [luna,milo,bruno,nina]=data.map(p=>addPatient(s,'student',p));
  const e1=createEncounter(s,'student',{patientId:luna.id,reason:'Control académico de rutina'});
  startEncounter(s,'student',e1.id,{box:'Box 1'});saveEncounter(s,'student',e1.id,{observations:'Alumno registró observaciones durante la práctica simulada.',weight:18.6,temperature:38.4,notes:'Pendiente de revisión por el docente.'});review(s,'student',e1.id,'submit');
  createEncounter(s,'student',{patientId:milo.id,reason:'Registro de ingreso y anamnesis'});
  const e3=createEncounter(s,'student',{patientId:bruno.id,reason:'Seguimiento académico'});
  startEncounter(s,'student',e3.id,{box:'Box 2'});saveEncounter(s,'student',e3.id,{observations:'Se registraron datos de ejemplo en la ficha.',weight:25.2,temperature:38.6,notes:'Caso revisado como ejercicio de documentación.'});review(s,'student',e3.id,'submit');review(s,'teacher',e3.id,'approve','Registro académico completo; continuar según instrucciones del docente.');
  createEncounter(s,'student',{patientId:nina.id,reason:'Entrevista inicial simulada'});
  const tomorrow=new Date(Date.now()+86400000).toISOString().slice(0,10)+'T10:30';
  addAppointment(s,'student',{patientId:luna.id,date:tomorrow,reason:'Revisión de seguimiento académico'});
  return s;
}
export function assistant(question){
  const q=str(question,'Pregunta',600).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const ending=' Consulta al docente responsable antes de aplicar cualquier procedimiento; si persiste una duda, revísala con él.';
  if(/urgenc|emergen|convuls|no respira|sangrado|intoxic|desmay|dolor intens|no puede respirar|accident|envenen/.test(q))return 'Si esto se refiere a un animal real con una posible urgencia, no esperes a una respuesta del chat: avisa al docente y contacta de inmediato a un servicio veterinario. Este asistente no puede evaluar urgencias.';
  if(/dosis|mg\/kg|medicament|recet|farmac|tratam|antibiot|diagnost|prescri|administr.*medic|inyec|cuanto.*(dar|comer)|darle|potencialmente tox/.test(q))return 'No calculo dosis, no prescribo medicamentos ni determino diagnósticos. En una práctica, registra el nombre del medicamento y la indicación exacta que entregue el docente en el borrador académico, nunca como receta clínica.'+ending;
  if(/anamnes|entrevista|tutor|pregunt.*(historia|registro)/.test(q))return 'Para estructurar la anamnesis como ejercicio académico, organiza el relato del tutor por motivo de consulta, inicio y evolución, antecedentes relevantes y lo que ya fue registrado. Distingue lo observado de lo referido y deja explícito lo que no conoces.'+ending;
  if(/ficha|nota|registro|observaci|document|peso|temperatur|examen/.test(q))return 'Registra cada observación con fecha, autor, dato medido y unidad cuando corresponda. Separa los antecedentes, los hallazgos objetivos y las preguntas pendientes; no inventes valores ni completes un campo que no has medido.'+ending;
  if(/seguimiento|control|agenda/.test(q))return 'En el apartado de controles, vincula la mascota con la fecha y el motivo del seguimiento. Documenta el objetivo académico y los temas que el docente debe verificar antes de dar el seguimiento por concluido.'+ending;
  if(/revisi|docente|evaluac|validac/.test(q))return 'Envía la ficha a revisión cuando estén registrados los hallazgos objetivos y las dudas pendientes. El docente puede dejar comentarios, devolverla al alumno o validar únicamente el ejercicio académico.'+ending;
  return 'Puedo ayudarte a estructurar una ficha, anamnesis, seguimiento o preparación de la revisión docente. No puedo aconsejar un tratamiento personalizado. Elige uno de esos objetivos de aprendizaje o consulta al docente.';
}
