import React,{useState} from 'react';
import {dateKey,monthCells,pad,shiftMonth} from './calendar.js';

const fullDate=new Intl.DateTimeFormat('es-CL',{dateStyle:'full'});
const monthDate=new Intl.DateTimeFormat('es-CL',{month:'long',year:'numeric'});
const numbers=n=>Array.from({length:n},(_,i)=>pad(i));

export default function CalendarPicker({name='date'}){
 const [today]=useState(()=>new Date());
 const [selected,setSelected]=useState(()=>new Date(today.getFullYear(),today.getMonth(),today.getDate()+1));
 const [month,setMonth]=useState(()=>shiftMonth(selected,0));
 const [hour,setHour]=useState('09'),[minute,setMinute]=useState('00');
 const selectedKey=dateKey(selected),value=selectedKey+'T'+hour+':'+minute;
 function select(d){setSelected(d);setMonth(shiftMonth(d,0))}
 return <fieldset className="appointment-calendar">
   <legend>Fecha y hora del control</legend>
   <div className="calendar-layout">
    <div className="calendar-month">
     <div className="calendar-top">
      <button type="button" className="calendar-arrow" aria-label="Mes anterior" onClick={()=>setMonth(m=>shiftMonth(m,-1))}>‹</button>
      <strong aria-live="polite">{monthDate.format(month)}</strong>
      <button type="button" className="calendar-arrow" aria-label="Mes siguiente" onClick={()=>setMonth(m=>shiftMonth(m,1))}>›</button>
     </div>
     <div className="calendar-grid" role="group" aria-label="Días del mes">
      {['Lu','Ma','Mi','Ju','Vi','Sá','Do'].map(d=><span className="calendar-weekday" key={d}>{d}</span>)}
      {monthCells(month).map((d,i)=>d?<button key={dateKey(d)} type="button" className={'calendar-day'+(dateKey(d)===selectedKey?' chosen':'')+(dateKey(d)===dateKey(today)?' today':'')} aria-label={fullDate.format(d)} aria-pressed={dateKey(d)===selectedKey} aria-current={dateKey(d)===dateKey(today)?'date':undefined} onClick={()=>select(d)}>{d.getDate()}</button>:<span key={'empty-'+i}/>)}
     </div>
     <button className="calendar-today" type="button" onClick={()=>select(today)}>Ir a hoy</button>
    </div>
    <div className="calendar-summary">
     <p className="eyebrow">FECHA SELECCIONADA</p>
     <p className="calendar-selected" aria-live="polite">{fullDate.format(selected)}</p>
     <div className="calendar-time">
      <label>Hora<select aria-label="Hora" value={hour} onChange={e=>setHour(e.target.value)}>{numbers(24).map(n=><option key={n}>{n}</option>)}</select></label>
      <span aria-hidden="true">:</span>
      <label>Minutos<select aria-label="Minutos" value={minute} onChange={e=>setMinute(e.target.value)}>{numbers(60).map(n=><option key={n}>{n}</option>)}</select></label>
     </div>
     <small>Formato de 24 horas · hora local</small>
    </div>
   </div>
   <input type="hidden" name={name} value={value}/>
 </fieldset>
}
