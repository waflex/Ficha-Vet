import {assistant as localAssistant} from './domain.js';

// Only fixed, non-identifying learning topics can leave this server.
const topics=[
  [/\bsoap\b|subjetiv|objetiv|hipotesis|plan de (atencion|examen)/,'Estructura SOAP y separación entre observación, hipótesis académica y plan supervisado'],
  [/anamnes|entrevista|antecedent|motivo de (consulta|ingreso)/,'Organización de la anamnesis y antecedentes referidos por el tutor'],
  [/temperatur|frecuencia cardiaca|frecuencia respiratoria|signos vitales|peso|condicion corporal|medicion/,'Registro de mediciones objetivas, unidades y datos no medidos (sin valores de referencia)'],
  [/examen fisico|hallazgo|observaci/,'Documentación descriptiva del examen físico y hallazgos observados (sin interpretar resultados)'],
  [/seguimiento|control|agenda/,'Documentación y organización de controles y seguimiento académico'],
  [/revisi|docente|validac|retroalimenta|evaluac/,'Preparación de una ficha para revisión docente y corrección de observaciones'],
  [/bioseguridad|higiene|asepsia|lavado de manos/,'Conceptos de higiene y bioseguridad en la práctica supervisada; no instrucciones de procedimientos'],
  [/microchip|identificaci/,'Identificación y registro de un microchip como identificador, sin datos personales'],
  [/nutricion|alimentacion/,'Conceptos generales de documentación nutricional; sin recomendaciones, cantidades o dietas'],
  [/anatomia|fisiologia/,'Diferencia conceptual entre anatomía y fisiología en el aprendizaje veterinario'],
  [/bienestar|etologia|comportamiento/,'Conceptos generales de bienestar animal y observación descriptiva del comportamiento'],
  [/consentimiento|privacidad|confidencial/,'Confidencialidad y consentimiento en el registro académico'],
  [/ficha|nota|registro|document/,'Documentación clínica académica clara, trazable y verificable'],
];
const normalize=q=>q.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const blocked=/urgenc|emergen|convuls|no respira|sangrad|intoxic|desmay|dolor intens|no puede respirar|accident|envenen|dosis|mg\s*\/\s*kg|medicament|recet|farmac|tratam|antibiot|diagnost|prescri|inyecc|inyec|cuanto.*(dar|comer)|darle|potencialmente tox|mi (perro|gato|mascota)|que le doy|sintomas/;
const systemInstruction='Eres un asistente de aprendizaje de FichaVet para estudiantes de veterinaria. Responde en español directo, con enfoque estrictamente educativo en el tema fijo. Contesta exactamente el objetivo solicitado, sin preámbulos. Para preguntas sobre cómo organizar, registrar o preparar algo, entrega una lista numerada de 3 a 5 pasos concretos, cada uno en una línea, máximo 18 palabras por paso. Para definiciones, usa una frase y hasta 3 puntos si ayudan. Para ejemplos, usa un esquema ficticio genérico, sin datos de animales reales. Usa lenguaje sencillo y no repitas la pregunta. No uses Markdown de negrita ni encabezados. Máximo 110 palabras. No interpretes hallazgos, no des consejos clínicos, diagnósticos, tratamientos, medicamentos, dosis, valores de referencia, dietas, instrucciones de procedimientos ni recomendaciones para un animal real. No inventes fuentes ni hechos. No solicites datos de pacientes o tutores. Si no sabes, reconoce la limitación. No añadas despedidas, firmas ni recordatorios de consultar al docente: el sistema los presenta por separado.';
const disclaimer='Consulta al docente responsable antes de aplicar cualquier procedimiento.';
const localEnding=disclaimer.slice(0,-1)+'; si persiste una duda, revísala con él.';
const fallback=(answer)=>({mode:'educativo local',answer:answer.endsWith(localEnding)?answer.slice(0,-localEnding.length).trim():answer,disclaimer});
export function createAssistant({env=process.env,fetcher=globalThis.fetch,now=Date.now}={}){
  const key=env.GEMINI_API_KEY?.trim();
  const model=env.GEMINI_MODEL||'gemini-3.5-flash-lite';
  const configured=Boolean(key)&&env.GEMINI_ENABLED!=='0'&&/^gemini-[a-z0-9.-]+$/.test(model);
  const requestedLimit=Number(env.GEMINI_DAILY_LIMIT||30);
  const limit=Number.isSafeInteger(requestedLimit)?Math.max(0,Math.min(100,requestedLimit)):30;
  let day='',count=0,inFlight=0,cooldownUntil=0;
  const cache=new Map();
  return async function answer(question){
    // Validate through the established local handler before any network work.
    const local=localAssistant(question);
    const q=normalize(question);
    if(!configured||blocked.test(q))return fallback(local);
    const topic=topics.find(([pattern])=>pattern.test(q))?.[1];
    if(!topic)return fallback(local);
    const intent=/\b(que es|que significa|define|definicion|en que consiste)\b/.test(q)?'Define el concepto brevemente, sin añadir pasos innecesarios.':/ejemplo|plantilla|modelo/.test(q)?'Muestra un esquema de ejemplo con campos genéricos, sin datos clínicos.':'Da una lista breve y concreta de pasos o campos que debe considerar el estudiante, no una definición extensa.';
    const cacheKey=topic+'|'+intent;
    const date=new Date(now()).toISOString().slice(0,10);
    if(date!==day){day=date;count=0;cache.clear();}
    if(cache.has(cacheKey))return cache.get(cacheKey);
    if(count>=limit||inFlight>=2||now()<cooldownUntil)return fallback(local);
    count++;inFlight++;
    try{
      const response=await fetcher('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent',{
        method:'POST',redirect:'error',signal:AbortSignal.timeout(10000),
        headers:{'Content-Type':'application/json','x-goog-api-key':key},
        body:JSON.stringify({systemInstruction:{parts:[{text:systemInstruction}]},contents:[{role:'user',parts:[{text:'Tema académico: '+topic+'. Objetivo: '+intent}]}],generationConfig:{maxOutputTokens:512,temperature:0.3,thinkingConfig:{thinkingLevel:'MINIMAL'}}})
      });
      if(!response.ok)throw Error('provider unavailable');
      const payload=await response.json();
      const candidate=payload.candidates?.[0];
      const result=candidate?.content?.parts?.filter(p=>!p.thought&&typeof p.text==='string').map(p=>p.text).join(' ').trim();
      if(candidate?.finishReason!=='STOP'||!result||result.length>2000||/\d\s*(mg|mcg|ml|g\s*\/\s*kg|ui)\b|(?:administra|receta|suministra|inyecta|dale)\s/i.test(result))throw Error('unusable response');
      const answer=result.replace(/(?:\s*Consulta al docente responsable antes de aplicar cualquier procedimiento\.?)+\s*$/i,'').trim();
      if(!answer)throw Error('empty response');
      const output={mode:'gemini',topic,answer,disclaimer};
      if(day===date)cache.set(cacheKey,output);
      return output;
    }catch{
      // No provider bodies, keys, or private questions in logs; no retries.
      cooldownUntil=now()+60000;
      return fallback(local);
    }finally{inFlight--;}
  }
}
