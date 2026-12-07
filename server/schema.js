function invalid(message='Datos de Gimnasio inválidos.') { throw Object.assign(Error(message),{status:400}); }
const object = value => value && typeof value==='object' && !Array.isArray(value);
const text = (value,max=200) => typeof value==='string' && value.length>0 && value.length<=max;
const number = (value,min,max,integer=false) => Number.isFinite(value) && value>=min && value<=max && (!integer || Number.isInteger(value));
function exact(value,keys) { if(!object(value)||Object.keys(value).some(key=>!keys.includes(key))) invalid('El servicio solo admite rutinas y registros de Gimnasio.'); }
function list(value,max) { if(!Array.isArray(value)||value.length>max) invalid(); }
function unique(value) { if(value.some(x=>!object(x))) invalid(); if(new Set(value.map(x=>x.id)).size!==value.length) invalid('Hay identificadores duplicados.'); }
function day(value) {
  return typeof value==='string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value+'T12:00:00Z').toISOString().slice(0,10)===value;
}
export function validateSnapshot(value) {
  exact(value,['workouts','sets','sessions']);
  list(value.workouts,500); list(value.sets,100000); list(value.sessions,20000);
  for(const rows of Object.values(value)) unique(rows);
  for(const w of value.workouts) {
    exact(w,['id','name','items']);
    if(!text(w.id,500)||!text(w.name,50)) invalid();
    list(w.items,200); unique(w.items);
    for(const i of w.items) {
      exact(i,['id','name','type','sets','rest',i.type==='time'?'seconds':'reps']);
      if(!text(i.id,500)||!text(i.name,60)||!['time','reps'].includes(i.type)||
        !number(i.sets,1,20,true)||!number(i.rest,5,600,true)||
        !(i.type==='time'?number(i.seconds,1,86400,true):number(i.reps,1,999,true))) invalid();
    }
  }
  for(const s of value.sets) {
    exact(s,['id','sessionId','exerciseId','workoutId','name','weight','reps','seconds','date','timestamp']);
    if(!text(s.id,2000)||!text(s.sessionId,500)||!text(s.exerciseId,500)||
      !(s.workoutId===null||text(s.workoutId,500))||!text(s.name,60)||!day(s.date)||
      !text(s.timestamp,40)||!Number.isFinite(Date.parse(s.timestamp))||
      !(s.weight===null||number(s.weight,0,9999))||
      !((s.reps===null&&number(s.seconds,1,86400,true))||(s.seconds===null&&number(s.reps,1,999,true)))) invalid();
  }
  for(const s of value.sessions) {
    exact(s,['id','title','date']);
    if(!text(s.id,500)||!text(s.title,50)||!number(s.date,0,8640000000000000,true)) invalid();
  }
  return value;
}
