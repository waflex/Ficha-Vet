// All values are local calendar dates, without UTC conversion.
export const pad=n=>String(n).padStart(2,'0');
export const dateKey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
export const shiftMonth=(date,delta)=>new Date(date.getFullYear(),date.getMonth()+delta,1);
export function monthCells(date){
 const first=shiftMonth(date,0);
 const offset=(first.getDay()+6)%7;
 const days=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();
 return Array.from({length:Math.ceil((offset+days)/7)*7},(_,i)=>i<offset||i>=offset+days?null:new Date(first.getFullYear(),first.getMonth(),i-offset+1));
}
