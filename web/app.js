'use strict';
const $ = id => document.getElementById(id);
const safe = (v, min, max, fallback) => { const n = Number(v); return Number.isInteger(n) && n >= min && n <= max ? n : fallback; };
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem('ritmo_' + key)) ?? fallback; } catch { return fallback; } };
const write = (key, value) => {
  try {
    localStorage.setItem('ritmo_' + key, JSON.stringify(value));
    if (['workouts','gym_data'].includes(key)) window.dispatchEvent(new CustomEvent('ritmo:gym-change'));
  } catch { alert(tr('No se pudieron guardar los cambios. Libera espacio y vuelve a intentarlo.')); }
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = s => `${Math.floor(s / 60).toString().padStart(2,'0')}:${(s % 60).toString().padStart(2,'0')}`;
let section = 'gimnasio', variation = 0, audio = null;
let settings = read('settings', {work:25, rest:5, cycles:4, morningMode:'dinamica', length:600});
const morningStartMode = () => settings.morningStart === 'preset' ? 'preset' : 'custom';
let mode = morningStartMode();
let custom = read('routines', []), workouts = read('workouts', []);
if (!Array.isArray(custom)) custom = [];
if (!Array.isArray(workouts)) workouts = [];
for (const [key, routines] of [['routines',custom],['workouts',workouts]]) {
  // Keep the original fallback IDs so older history still maps to the right exercise.
  if (key === 'workouts') for (const workout of routines) {
    workout.items.forEach((item,index) => { item.id ||= workout.id + '-' + index; });
  }
  const cleaned = RitmoGym.cleanRoutines(routines);
  if (cleaned === routines) continue;
  if (key === 'routines') custom = cleaned;
  else workouts = cleaned;
  write(key,cleaned);
}
let customId = custom[0]?.id || '', workoutId = workouts[0]?.id || '';
let pom, morning, gym, editorKind = null, editingId = null;
const timerPrefs = read('timerPrefs', {});
const lastSessions = read('lastSessions', {});
const sessionHistory = read('sessionHistory', {});
if (sessionHistory.gym?.some(entry => entry.sets?.some(set => RitmoGym.isRemovedExercise(set.name)))) {
  sessionHistory.gym = RitmoGym.cleanGymHistory(sessionHistory.gym);
  write('sessionHistory',sessionHistory);
}
if (lastSessions.morning) {
  const items = RitmoGym.withoutRemovedExercises(lastSessions.morning.items);
  if (items !== lastSessions.morning.items) {
    if (items.length) lastSessions.morning.items = items;
    else delete lastSessions.morning;
    write('lastSessions',lastSessions);
  }
}
const timerOwners = ['pom', 'morning', 'gym'];
const timerTabs = { pom:'pomodoro', morning:'despertar', gym:'gimnasio' };
const timers = () => ({ pom, morning, gym });

function addHistory(owner, entry) {
  const entries = sessionHistory[owner] ||= [];
  if (entries.some(item => item.id === entry.id)) return;
  entries.unshift({ ...entry, date: Date.now() });
  write('sessionHistory', sessionHistory);
  if (owner === 'gym') window.dispatchEvent(new CustomEvent('ritmo:gym-change'));
}

function historyDetails(owner, entry) {
  if (owner === 'morning') {
    const count = entry.count ?? Number(entry.details?.match(/^\d+(?= ejercicios$)/)?.[0]);
    if (Number.isInteger(count)) return tr('{0} ejercicios', count);
  }
  if (entry.sets) {
    const number = new Intl.NumberFormat(language);
    return entry.sets.map(set => set.name + ' · ' + (set.seconds != null ? number.format(set.seconds) + ' s' : tr('{0} rep.', number.format(set.reps))) +
      (set.weight == null ? '' : ' · ' + number.format(set.weight) + ' kg')).join('\n');
  }
  return entry.details || '';
}

function openHistory(owner) {
  const titles = { pom:'Pomodoro', morning:'Despertar', gym:'Gimnasio' };
  const entries = sessionHistory[owner] || [];
  const date = new Intl.DateTimeFormat(language, { dateStyle:'medium', timeStyle:'short' });
  $('history-title').textContent = tr('Historial de {0}', tr(titles[owner]));
  $('history-empty').hidden = entries.length > 0;
  $('history-list').innerHTML = entries.map(entry => `<li><strong>${esc(owner === 'pom' || entry.preset || (owner === 'morning' && entry.title === 'Rutina preparada') ? tr(entry.title) : entry.title)}</strong><small>${esc(date.format(entry.date))} · ${esc(historyDetails(owner, entry))}</small></li>`).join('');
  $('history-dialog').showModal();
}

function rememberSession(owner, timer) {
  if (timer.sessionId) return;
  timer.sessionId = globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
  if (owner === 'pom') lastSessions.pom = { ...timer.config };
  if (owner === 'morning') lastSessions.morning = { mode, customId, items: timer.items, morningMode: settings.morningMode, length: settings.length };
  write('lastSessions', lastSessions);
  updateRepeatButtons();
}

function updateRepeatButtons() {
  $('pom-repeat').hidden = !lastSessions.pom;
  $('morning-repeat').hidden = !lastSessions.morning ||
    (lastSessions.morning.mode === 'custom' && !custom.some(routine => routine.id === lastSessions.morning.customId));
  $('gym-repeat').hidden = !workouts.some(workout => workout.id === lastSessions.gym?.workoutId);
}

function repeatSession(owner) {
  const saved = lastSessions[owner];
  const current = timers()[owner];
  if (!saved || (current.sessionId && (owner !== 'gym' || gym.counts.size) && !(owner === 'gym' ? gymFinished() : current.done) && !confirm(tr('¿Reiniciar este modo y repetir la última sesión?')))) return;
  if (owner === 'pom') {
    Object.assign(settings, saved);
    for (const [id, key] of [['work-min','work'], ['break-min','rest'], ['cycles','cycles']]) $(id).value = settings[key];
    write('settings', settings);
    resetPom();
    start(pom);
  } else if (owner === 'morning') {
    mode = saved.mode;
    if (mode === 'custom') customId = saved.customId;
    else {
      settings.morningMode = saved.morningMode;
      settings.length = saved.length;
      $('morning-mode').value = settings.morningMode;
      $('morning-length').value = settings.length;
      write('settings', settings);
    }
    resetMorning(mode === 'preset' ? saved.items : undefined);
    start(morning);
  } else {
    workoutId = saved.workoutId;
    resetGym(true);
  }
  render();
}

function saveActive(owner, timer) {
  const { alert, syncing, counts, ...state } = timer;
  write('activeTimer', { owner, state, mode, customId, workoutId });
}

function clearActive(owner) {
  if (read('activeTimer', null)?.owner === owner) write('activeTimer', null);
}

function chime() {
  try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); const t = audio.currentTime;
    [660,830].forEach((hz,i) => { const osc=audio.createOscillator(), gain=audio.createGain(); osc.type='sine'; osc.frequency.value=hz; gain.gain.setValueAtTime(.0001,t+i*.12); gain.gain.exponentialRampToValueAtTime(.09,t+i*.12+.04); gain.gain.exponentialRampToValueAtTime(.0001,t+i*.12+.7); osc.connect(gain).connect(audio.destination); osc.start(t+i*.12); osc.stop(t+i*.12+.75); });
  } catch {} }
function clock(owner, label, remaining, duration, status, running, disabled=false) {
  const isFinalSeconds = timerPrefs.countdown && owner !== 'pom' && running && remaining >= 1 && remaining <= 3;
  let next = '';
  if (owner === 'morning' && !morning.done) next = morningName(morning.items[morning.index + 1]);
  const ratio = duration ? Math.max(0, Math.min(1, remaining/duration)) : 0;
  $(owner+'-clock').innerHTML = `<div class="card clock"><span class="eyebrow">${esc(label)}</span><div class="ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="track" cx="50" cy="50" r="43"/><circle class="progress" cx="50" cy="50" r="43" stroke-dasharray="270.18" stroke-dashoffset="${(270.18*(1-ratio)).toFixed(2)}"/></svg><div class="inside"><span class="time ${isFinalSeconds ? 'countdown' : ''}" role="timer">${isFinalSeconds ? remaining : fmt(Math.max(0,remaining))}</span><span class="status">${esc(status)}</span></div></div>${next ? `<p class="next-exercise">${esc(tr('Siguiente: {0}', next))}</p>` : ''}<div class="controls"><button class="primary" data-clock="${owner}" ${disabled?'disabled':''}>${tr(running?'Pausar':remaining===0?'Repetir':'Iniciar / reanudar')}</button><button class="secondary" data-reset="${owner}">${tr('Reiniciar')}</button></div></div>`;
}
// El reloj usa una hora de finalización; no pierde segundos al bloquear la pantalla.
const modeNames = { pom:'Pomodoro', morning:'Despertar', gym:'Gimnasio' };
const ownerOf = timer => timer === pom ? 'pom' : timer === morning ? 'morning' : 'gym';

function nextDurations(owner, t) {
  const plan = [];
  if (owner === 'pom' && timerPrefs.autoPom) {
    for (let cycle = t.cycle; cycle <= t.config.cycles; cycle++) {
      if (cycle > t.cycle) plan.push(t.config.work * 60000);
      if (cycle > t.cycle || t.phase === 'work') plan.push(t.config.rest * 60000);
    }
  }
  if (owner === 'morning' && timerPrefs.autoMorning) {
    for (let i = t.index + 1; i < t.items.length; i++) {
      const rest = t.items[i - 1].pause ?? t.transition;
      if ((i > t.index + 1 || t.phase === 'exercise') && rest > 0) plan.push(rest * 1000);
      plan.push(t.items[i].seconds * 1000);
    }
  }
  return plan;
}

function start(t, at = Date.now() + t.remaining * 1000) {
  if (t.done || t.remaining <= 0) return;
  const owner = ownerOf(t);
  rememberSession(owner, t);
  t.until = at;
  t.running = true;
  t.nativeToken = null;
  t.nativePhase = 0;
  t.plan = nextDurations(owner, t);
  t.alert = window.ritmoAlerts?.schedule(at, modeNames[owner], t.plan, Boolean(timerPrefs.vibration));
  const alert = t.alert;
  saveActive(owner, t);
  alert?.scheduled.then(token => {
    if (t.alert !== alert || timers()[owner] !== t) return;
    t.alert = null;
    t.nativeToken = token || null;
    saveActive(owner, t);
  });
}

function pause(t) {
  if (!t?.running) return;
  const owner = ownerOf(t);
  t.remaining = Math.max(1, Math.ceil((t.until - Date.now()) / 1000));
  t.running = false;
  t.alert = null;
  t.nativeToken = null;
  window.ritmoAlerts?.cancel();
  saveActive(owner, t);
}

function advanceTimer(owner) {
  if (owner === 'pom') nextPom();
  if (owner === 'morning') nextMorning();
}

async function syncNative(owner, t) {
  const token = t.nativeToken;
  if (!token || t.syncing) return;
  t.syncing = true;
  try {
    const status = await window.ritmoAlerts.status(token);
    if (timers()[owner] !== t || t.nativeToken !== token) return;
    if (!status.token) {
      t.nativeToken = null;
      t.alert = null;
      saveActive(owner, t);
      return;
    }
    if (status.phase === t.nativePhase && (status.at || 0) === (t.running ? t.until : 0)) return;
    while (t.nativePhase < status.phase) {
      t.nativePhase++;
      t.running = false;
      t.remaining = 0;
      advanceTimer(owner);
    }
    t.running = status.at > 0;
    t.until = status.at;
    if (t.running) t.remaining = Math.max(1, Math.ceil((status.at - Date.now()) / 1000));
    if (status.remaining > 0) t.remaining = Math.ceil(status.remaining / 1000);
    if (status.done) {
      t.nativeToken = null;
      t.alert = null;
      if (t.done || owner === 'gym') clearActive(owner); else saveActive(owner, t);
    } else saveActive(owner, t);
  } catch (error) {
    console.warn('No se pudo leer el temporizador de Android:', error);
  } finally {
    t.syncing = false;
  }
}

function tick(owner, t) {
  if (!t.running) return;
  t.remaining = Math.max(0, Math.ceil((t.until - Date.now()) / 1000));
  if (t.remaining > 0 || t.nativeToken || t.alert) return;
  const until = t.until;
  const auto = t.plan?.length > 0;
  t.running = false;
  if (window.ritmoAlerts?.play) window.ritmoAlerts.play(modeNames[owner]); else chime();
  if (timerPrefs.vibration) navigator.vibrate?.([220, 100, 220]);
  advanceTimer(owner);
  if (auto && !t.done) start(t, until + t.duration * 1000);
  else if (t.done || owner === 'gym') clearActive(owner);
  else saveActive(owner, t);
}

function restoreActive() {
  const saved = read('activeTimer', null);
  if (!saved?.state?.sessionId || !timerOwners.includes(saved.owner)) return;
  const { owner, state } = saved;
  if (owner === 'morning' && state.items?.some(item => RitmoGym.isRemovedExercise(item.name))) {
    window.ritmoAlerts?.cancel?.();
    clearActive(owner);
    return;
  }
  state.syncing = false;
  if (owner === 'pom') pom = state;
  if (owner === 'morning') {
    if (saved.mode === 'custom' && !custom.some(routine => routine.id === saved.customId)) return;
    mode = saved.mode;
    customId = saved.customId;
    morning = state;
  }
  if (owner === 'gym') {
    if (!workouts.some(workout => workout.id === saved.workoutId)) return;
    workoutId = saved.workoutId;
    resetGym(false, false);
    const {log, exercise, set, done, sessionId, ...rest} = state;
    if (gym.sessionId !== sessionId) { clearActive('gym'); return; }
    const selectedId = rest.exerciseId || currentWorkout().items[exercise]?.id;
    Object.assign(gym, rest);
    selectGymExercise(selectedId);
  }
  section = timerTabs[owner];
  showTab(section);
  const timer = timers()[owner];
  if (timer.nativeToken && window.ritmoAlerts?.status) syncNative(owner, timer);
  else {
    timer.nativeToken = null;
    if (timer.running && timer.until > Date.now()) start(timer, timer.until);
    else tick(owner, timer);
  }
}
function today(d = new Date()) { return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function showTab(tab) {
  if (!['pomodoro','despertar','gimnasio'].includes(tab)) return;
  if (section !== tab) {
    [pom,morning,gym].forEach(pause);
    if (section === 'gimnasio') stopGymSetTimer();
    if (tab === 'despertar' && mode !== morningStartMode() && (!morning.sessionId || morning.done)) {
      mode = morningStartMode();
      resetMorning();
    }
  }
  section = tab;
  document.querySelectorAll('[data-tab]').forEach(button => button.setAttribute('aria-selected',String(button.dataset.tab === tab)));
  document.querySelectorAll('.page').forEach(page => page.classList.toggle('active',page.id === tab));
  render();
}

function resetPom() {
  if (pom?.running || pom?.nativeToken) window.ritmoAlerts?.cancel();
  if (pom) clearActive('pom');
  const config = { work:settings.work, rest:settings.rest, cycles:settings.cycles };
  pom = { config, phase:'work', cycle:1, remaining:config.work*60, duration:config.work*60, running:false, done:false };
  renderPom();
}
function nextPom() {
  const { config } = pom;
  if (pom.phase === 'work') {
    addHistory('pom', { id: pom.sessionId + ':' + pom.cycle, title: 'Concentración', details: config.work + ' min' });
    pom.phase = 'break';
    pom.duration = config.rest * 60;
  } else if (pom.cycle < config.cycles) {
    pom.cycle++;
    pom.phase = 'work';
    pom.duration = config.work * 60;
  } else {
    pom.done = true;
    return;
  }
  pom.remaining = pom.duration;
}
function renderPom() { $('pom-progress').textContent=tr('Ciclo {0} de {1}', pom.cycle, pom.config.cycles); clock('pom',tr(pom.done?'Sesión terminada':pom.phase==='work'?'Concentración':'Descanso'),pom.remaining,pom.duration,tr(pom.done?'Has completado todos los ciclos':pom.phase==='work'?'Momento de concentrarse':'Tómate un descanso'),pom.running); }

function presetExercises() { const bank=despertarPools[settings.morningMode].blocks; const date=today(); const seed=[...date].reduce((a,c)=>a*31+c.charCodeAt(0),0)>>>0; const count=settings.length===300?3:5;
  const indices=count===5?[0,1,2,3,4]:[0,2,4].map(i=>(i+(seed%5))%5).sort();
  return indices.map((i,j)=>bank[i][(seed+variation+j)%bank[i].length]); }
function morningSteps() { if(mode==='custom'){const routine=custom.find(r=>r.id===customId);return (routine?.items||[]).map(x=>({name:x.name,detail:'Rutina personal',gear:'',seconds:x.seconds,pause:x.pause ?? 10}));} const items=presetExercises(), transition=15, seconds=(settings.length-transition*(items.length-1))/items.length;
  return items.map(x=>({...x,seconds})); }
function resetMorning(items = morningSteps()) {
  if (morning?.running || morning?.nativeToken) window.ritmoAlerts?.cancel();
  if (morning) clearActive('morning');
  const transition = mode === 'preset' ? 15 : 10;
  const title = mode === 'preset' ? 'Rutina preparada' : custom.find(routine => routine.id === customId)?.name;
  const duration = items[0]?.seconds || 0;
  morning = { items, title, transition, index:0, phase:'exercise', remaining:duration, duration, running:false, done:false };
  renderMorning();
}
function nextMorning() { if(morning.phase==='exercise' && morning.index<morning.items.length-1){const rest=morning.items[morning.index].pause ?? morning.transition; if(rest>0){morning.phase='transition';morning.duration=rest;}else{morning.index++;morning.duration=morning.items[morning.index].seconds;}} else if(morning.phase==='transition'){morning.index++;morning.phase='exercise';morning.duration=morning.items[morning.index].seconds;} else {morning.done=true;if(mode==='preset') registerStreak(); addHistory('morning', { id:morning.sessionId, title:morning.title, count:morning.items.length, preset:mode === 'preset' }); return;} morning.remaining=morning.duration;renderMorning(); }
function registerStreak() { const last=read('streak',{date:'',count:0}), now=today();if(last.date===now)return;const previous=new Date(now+'T12:00:00');previous.setDate(previous.getDate()-1);write('streak',{date:now,count:last.date===`${previous.getFullYear()}-${String(previous.getMonth()+1).padStart(2,'0')}-${String(previous.getDate()).padStart(2,'0')}`?last.count+1:1}); }
function morningName(exercise) {
  return exercise && (mode === 'preset' ? tr(exercise.name) : exercise.name);
}

function renderMorning() { const st=read('streak',{count:0});$('streak').textContent=tr('Racha: {0} días', st.count || 0); const total=morning.items.reduce((n,x,i)=>n+x.seconds+(i+1<morning.items.length ? (x.pause ?? morning.transition) : 0),0);$('morning-total').textContent=tr('{0} ejercicios · {1} en total, con transiciones', morning.items.length, fmt(total));
  $('morning-list-title').textContent=mode==='preset'?tr('Ejercicios de hoy'):custom.find(r=>r.id===customId)?.name||tr('Mi rutina');$('change-session').hidden=mode!=='preset';$('morning-list').innerHTML=morning.items.map((x,i)=>`<li class="${morning.done||i<morning.index?'done':i===morning.index?'active':''}"><strong>${esc(morningName(x))}</strong><small>${esc(tr((x.detail||'').replace(/^\d+ seg(?:\/lado)?\s*•\s*/,'')))} ${x.gear && x.gear!=='—'?'· '+esc(tr(x.gear)):''} · ${fmt(x.seconds)}${/\/lado/.test(x.detail||'')?' (' + tr('cambia de lado a mitad del tiempo') + ')':''}</small></li>`).join('');
  const current=morning.items[morning.index];const label=morning.done?tr('Rutina terminada'):morning.phase==='transition'?tr('Cambio de ejercicio'):morningName(current)||tr('Sin ejercicios'); const status=morning.done?tr('Completada'):morning.phase==='transition'?tr('Después: {0}', morningName(morning.items[morning.index+1]) || ''):current && /\/lado/.test(current.detail||'') && morning.remaining<=current.seconds/2?tr('Ahora, el otro lado'):tr('{0} de {1}', morning.index+1, morning.items.length);
  clock('morning',label,morning.remaining,morning.duration,status,morning.running,!current); }
function renderCustomSelect() { $('custom-select').innerHTML=custom.length?custom.map(r=>`<option value="${esc(r.id)}">${esc(r.name)}</option>`).join(''):`<option value="">${tr('Crea tu primera rutina')}</option>`;if(!custom.some(r=>r.id===customId))customId=custom[0]?.id||'';$('custom-select').value=customId;$('edit-routine').disabled=$('delete-routine').disabled=!customId; }

const gymData = read('gym_data', {sessions:{}, sets:[]});
const gymDrafts = new Map();
const cleanedGymSets = RitmoGym.withoutRemovedExercises(gymData.sets);
if (cleanedGymSets !== gymData.sets) {
  const remainingSessions = new Set(cleanedGymSets.map(set => set.sessionId));
  const removedSessions = new Set(gymData.sets.filter(set => RitmoGym.isRemovedExercise(set.name)).map(set => set.sessionId));
  for (const id of Object.keys(gymData.sessions)) {
    const sessionId = gymData.sessions[id];
    if (removedSessions.has(sessionId) && !remainingSessions.has(sessionId)) delete gymData.sessions[id];
  }
  gymData.sets = cleanedGymSets;
  write('gym_data',gymData);
}
const originalSetCount = gymData.sets.length;
const makeId = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
let statsExercise = '';
function importGymSets(entry, workout, isActive = false) {
  if (gymData.sets.some(record => record.sessionId === entry.id)) return;
  const timestamp = new Date(entry.date || Date.now());
  for (const set of RitmoGym.withoutRemovedExercises(entry.sets) || []) {
    const indexed = workout?.items[set.exercise];
    const item = indexed?.name === set.name ? indexed : workout?.items.find(item => item.name === set.name);
    gymData.sets.push({sessionId:entry.id, exerciseId:item?.id || 'legacy:' + entry.title + ':' + set.name,
      workoutId:workout?.id, name:set.name, weight:set.weight ?? null, reps:set.reps, seconds:null,
      date:today(timestamp), timestamp:timestamp.toISOString()});
  }
  if (isActive) gymData.sessions[workout.id] = entry.id;
}
for (const entry of sessionHistory.gym || []) {
  const matches = workouts.filter(workout => workout.name === entry.title);
  importGymSets(entry, matches.length === 1 ? matches[0] : null);
}
const priorGymTimer = read('activeTimer', null);
if (priorGymTimer?.owner === 'gym' && priorGymTimer.state?.log?.length) {
  const workout = workouts.find(item => item.id === priorGymTimer.workoutId);
  const log = RitmoGym.withoutRemovedExercises(priorGymTimer.state.log);
  if (workout && log.length) importGymSets({id:priorGymTimer.state.sessionId, sets:log,
    title:workout.name, date:priorGymTimer.state.until || Date.now()}, workout, true);
  if (log !== priorGymTimer.state.log) {
    priorGymTimer.state.log = log;
    write('activeTimer',priorGymTimer);
  }
}

if (gymData.sets.length > originalSetCount) write('gym_data', gymData);

const currentWorkout = () => workouts.find(workout => workout.id === workoutId);
const gymItem = () => currentWorkout()?.items.find(item => item.id === gym.exerciseId);
const gymCount = id => gym.counts.get(id) || 0;
const gymFinished = () => currentWorkout()?.items.every(item => gymCount(item.id) >= item.sets);

function selectGymExercise(preferred) {
  const items = currentWorkout()?.items || [];
  gym.exerciseId = items.find(item => item.id === preferred)?.id
    || items.find(item => gymCount(item.id) < item.sets)?.id || items[0]?.id;
}

function resetGym(newSession = false, discardRest = true) {
  if (discardRest && gym) {
    if (gym.running || gym.nativeToken || gym.alert) window.ritmoAlerts?.cancel();
    clearActive('gym');
  }
  const sessionId = newSession ? makeId() : gymData.sessions[workoutId] || makeId();
  const counts = new Map();
  for (const record of gymData.sets) {
    if (record.sessionId === sessionId) counts.set(record.exerciseId, (counts.get(record.exerciseId) || 0) + 1);
  }
  gym = {started:newSession || counts.size > 0, engaged:newSession, sessionId, counts, remaining:0, running:false};
  if (newSession && workoutId) {
    gymData.sessions[workoutId] = sessionId;
    write('gym_data', gymData);
  }
  selectGymExercise();
  renderGym();
}

const gymDraftKey = item => gym.sessionId + ':' + item.id;
let activeGymTimer = null;

function gymTimerElapsed(timer) {
  const elapsed = timer.elapsed + (timer.startedAt === null ? 0 : Math.max(0, Date.now() - timer.startedAt));
  return Math.min(elapsed, timer.limit);
}

function stopGymSetTimer() {
  if (!activeGymTimer) return;
  const {draft, timer} = activeGymTimer;
  timer.elapsed = gymTimerElapsed(timer);
  timer.startedAt = null;
  draft.measurement = Math.max(1, Math.floor(timer.elapsed / 1000));
  activeGymTimer = null;
}

function renderGymSetTimer() {
  const form = $('gym-set-form');
  const item = gymItem();
  if (!form || item?.type !== 'time') return;
  const draft = gymDrafts.get(gymDraftKey(item));
  const timer = draft?.timer;
  const running = timer?.startedAt != null;
  const elapsed = timer ? gymTimerElapsed(timer) : 0;
  const seconds = (timer?.mode ?? draft?.mode) === 'up' ? Math.floor(elapsed / 1000) :
    Math.ceil(((timer?.limit ?? item.seconds * 1000) - elapsed) / 1000);
  const display = $('gym-set-time');
  const value = fmt(seconds);
  if (display.textContent !== value) display.textContent = value;
  const toggle = $('gym-set-toggle');
  const label = tr(running ? 'Pausar' : elapsed ? 'Reanudar' : 'Iniciar');
  if (toggle.textContent !== label) toggle.textContent = label;
  toggle.disabled = !!timer && elapsed >= timer.limit;
  $('gym-set-reset').disabled = !running && !elapsed;
  $('gym-set-mode').disabled = !!timer && (running || elapsed > 0);
  form.elements.measurement.readOnly = running;
  if (!running && draft?.measurement != null && form.elements.measurement.value !== String(draft.measurement)) {
    form.elements.measurement.value = draft.measurement;
  }
}

function tickGymSetTimer() {
  const timer = activeGymTimer?.timer;
  if (timer && gymTimerElapsed(timer) >= timer.limit) {
    stopGymSetTimer();
    if (timer.mode === 'down') {
      if (window.ritmoAlerts?.play) window.ritmoAlerts.play('Gimnasio'); else chime();
      if (timerPrefs.vibration) navigator.vibrate?.([220, 100, 220]);
    }
  }
  if (section === 'gimnasio') renderGymSetTimer();
}

function handleGymSetTimer(event) {
  const control = event.target.closest('[data-set-timer]');
  const item = gymItem();
  if (!control || item?.type !== 'time') return;
  const form = control.form;
  const key = gymDraftKey(item);
  const draft = gymDrafts.get(key) || {};
  draft.weight = form.elements.weight.value;
  const mode = $('gym-set-mode').value;
  if (control.dataset.setTimer === 'reset') {
    stopGymSetTimer();
    draft.timer = null;
    draft.measurement = item.seconds;
  } else if (activeGymTimer?.key === key) {
    tickGymSetTimer();
    stopGymSetTimer();
  } else {
    stopGymSetTimer();
    draft.mode = mode;
    draft.timer ||= {mode, elapsed:0, startedAt:null, limit:(mode === 'up' ? 86400 : item.seconds) * 1000};
    draft.timer.startedAt = Date.now();
    draft.measurement = form.elements.measurement.value;
    activeGymTimer = {key, draft, timer:draft.timer};
  }
  gymDrafts.set(key, draft);
  renderGymSetTimer();
}

function completeSet(form) {
  const item = gymItem();
  if (!item || gymCount(item.id) >= item.sets) return;
  if (activeGymTimer?.key === gymDraftKey(item)) {
    tickGymSetTimer();
    stopGymSetTimer();
    renderGymSetTimer();
  }
  const timestamp = new Date();
  const measurement = Number(form.elements.measurement.value);
  const record = {
    id:makeId(),
    sessionId:gym.sessionId, exerciseId:item.id, workoutId, name:item.name,
    weight:form.elements.weight.value === '' ? null : Number(form.elements.weight.value),
    reps:item.type === 'time' ? null : measurement,
    seconds:item.type === 'time' ? measurement : null,
    date:today(timestamp), timestamp:timestamp.toISOString()
  };
  const updated = {sessions:{...gymData.sessions, [workoutId]:gym.sessionId}, sets:[...gymData.sets, record]};
  try {
    localStorage.setItem('ritmo_gym_data', JSON.stringify(updated));
  } catch {
    alert(tr('No se pudo guardar la serie. Libera espacio y vuelve a intentarlo.'));
    return;
  }
  Object.assign(gymData, updated);
  gym.engaged = true;
  window.dispatchEvent(new CustomEvent('ritmo:gym-change'));
  gymDrafts.delete(gymDraftKey(item));
  if (item.type === 'time') {
    const draft = gymDrafts.get(gymDraftKey(item));
    if (draft) { draft.timer = null; draft.measurement = item.seconds; }
  }
  lastSessions.gym = {workoutId};
  write('lastSessions', lastSessions);
  updateRepeatButtons();
  gym.counts.set(item.id, gymCount(item.id) + 1);
  const next = gymCount(item.id) < item.sets ? item :
    currentWorkout().items.find(other => gymCount(other.id) < other.sets);
  pause(gym);
  if (next) {
    gym.exerciseId = next.id;
    gym.remaining = gym.duration = item.rest;
    start(gym);
  } else {
    gym.remaining = 0;
    clearActive('gym');
    addHistory('gym', {id:gym.sessionId, title:currentWorkout().name,
      sets:gymData.sets.filter(set => set.sessionId === gym.sessionId)});
    if (window.ritmoAlerts?.play) window.ritmoAlerts.play('Gimnasio'); else chime();
    if (timerPrefs.vibration) navigator.vibrate?.([220, 100, 220]);
  }
  renderGym();
}

function sessionTable(entry, index) {
  const title = tr(index ? 'Sesión anterior' : 'Última sesión');
  const date = new Date(entry.date).toLocaleString(language, {dateStyle:'medium', timeStyle:'short'});
  const number = new Intl.NumberFormat(language);
  const counts = new Map();
  const rows = entry.sets.map(set => {
    const key = set.exerciseId ?? set.exercise ?? set.name;
    const ordinal = (counts.get(key) || 0) + 1;
    counts.set(key, ordinal);
    const result = set.seconds != null ? number.format(set.seconds) + ' s'
      : set.reps == null ? '—' : tr('{0} rep.', number.format(set.reps));
    const weight = set.weight == null ? '—' : number.format(set.weight);
    return `<tr><th scope="row">${esc(set.name)}</th><td>${ordinal}</td><td>${result}</td><td>${weight}</td></tr>`;
  });
  const headers = ['Ejercicio', 'Serie', 'Resultado', 'Peso (kg)'];
  return `<details class="gym-recap" data-session="${esc(entry.id)}">
    <summary id="recap-${index}">${title} <small>${esc(date)}</small></summary>
    <div class="gym-table-scroll"><table aria-labelledby="recap-${index}">
      <thead><tr>${headers.map(label => '<th scope="col">' + tr(label) + '</th>').join('')}</tr></thead>
      <tbody>${rows.join('')}</tbody>
    </table></div>
  </details>`;
}

function renderGym() {
  const item = gymItem();
  if (activeGymTimer && (!item || activeGymTimer.key !== gymDraftKey(item) ||
      gymDrafts.get(activeGymTimer.key)?.timer !== activeGymTimer.timer)) stopGymSetTimer();
  const workout = currentWorkout();
  const items = workout?.items || [];
  const completed = items.reduce((sum, item) => sum + Math.min(gymCount(item.id), item.sets), 0);
  const goal = items.reduce((sum, item) => sum + item.sets, 0);
  $('gym-progress').textContent = !workout ? tr('Crea un entrenamiento para empezar.')
    : goal ? tr('{0} de {1} series completadas', completed, goal) : tr('Añade un ejercicio al entrenamiento.');
  $('gym-start').hidden = !goal || (gym.started && !gymFinished());
  const recent = (sessionHistory.gym || []).filter(entry =>
    entry.sets?.some(set => set.workoutId === workoutId || gymData.sets.some(record => record.workoutId === workoutId && record.sessionId === entry.id))).slice(0,2);
  const comparison = $('gym-comparison');
  const expanded = new Set([...comparison.querySelectorAll('details[open]')].map(panel => panel.dataset.session));
  comparison.innerHTML = recent.map(sessionTable).join('');
  for (const panel of comparison.children) panel.open = expanded.has(panel.dataset.session);
  $('gym-restart').hidden = !goal || !gym.counts.size || gymFinished();
  $('gym-exercises').innerHTML = items.map((item, index) => {
    const id = esc(item.id);
    const selected = item.id === gym.exerciseId;
    const count = gymCount(item.id);
    const timed = item.type === 'time';
    const planned = timed ? item.seconds : item.reps;
    const draft = gymDrafts.get(gymDraftKey(item));
    const controls = gym.started && selected && count < item.sets ? `
      <form id="gym-set-form">
        ${timed ? `<div class="gym-set-timer">
          <div class="gym-set-timer-top">
            <strong id="gym-set-time" role="timer" aria-label="${tr('Tiempo de la serie')}"></strong>
            <select id="gym-set-mode" aria-label="${tr('Modo del temporizador')}">
              <option value="down">${tr('Cuenta atrás')}</option>
              <option value="up" ${draft?.mode === 'up' ? 'selected' : ''}>${tr('Cronómetro')}</option>
            </select>
          </div>
          <div class="gym-set-timer-actions">
            <button type="button" id="gym-set-toggle" class="secondary" data-set-timer="toggle">${tr('Iniciar')}</button>
            <button type="button" id="gym-set-reset" class="quiet" data-set-timer="reset">${tr('Reiniciar')}</button>
          </div>
        </div>` : ''}
        <div class="fields two">
          <label>${tr('Peso (kg)')}<input name="weight" type="number" inputmode="decimal" min="0" max="9999" step="any" value="${esc(draft?.weight ?? '')}"></label>
          <label>${tr(timed ? 'Duración real (s)' : 'Repeticiones realizadas')}<input name="measurement" type="number" inputmode="numeric" min="${timed ? 1 : 0}" max="${timed ? 86400 : 999}" required value="${esc(draft?.measurement ?? (timed ? planned : ''))}"></label>
        </div>
        <button>${tr('Terminar serie')}</button>
      </form>` : '';
    return `<div class="exercise-item ${selected ? 'active' : ''}" data-exercise="${id}">
      <div class="gym-item-header">
        <button type="button" class="gym-select-exercise" data-gym="select" aria-label="${esc(tr('Elegir {0}', item.name))}" aria-pressed="${selected}">
          <span class="gym-radio" aria-hidden="true"></span><strong>${esc(item.name)}</strong>
        </button>
        <div class="gym-item-actions">
          <button type="button" class="gym-icon gym-edit-icon" data-gym="edit" aria-label="${esc(tr('Editar {0}', item.name))}"><span aria-hidden="true">✎</span></button>
          <button type="button" class="gym-icon gym-remove-icon" data-gym="remove" aria-label="${esc(tr('Quitar {0}', item.name))}"><span aria-hidden="true">×</span></button>
          <button type="button" class="gym-icon" data-gym="up" aria-label="${esc(tr('Subir {0}', item.name))}" ${index === 0 ? 'disabled' : ''}><span aria-hidden="true">↑</span></button>
          <button type="button" class="gym-icon" data-gym="down" aria-label="${esc(tr('Bajar {0}', item.name))}" ${index === items.length - 1 ? 'disabled' : ''}><span aria-hidden="true">↓</span></button>
        </div>
      </div>
      <small>${tr('{0}/{1} series · {2} · {3} s de descanso', count, item.sets, timed ? planned + ' s' : tr('{0} repeticiones', planned), item.rest)}</small>
      ${controls}
    </div>`;
  }).join('');
  renderGymSetTimer();
  if (!$('gym-stats-view').hidden) renderGymStats();
  renderGymClock();
}

function renderGymClock() {
  const active = gym.running || gym.remaining > 0;
  const time = $('gym-rest-time');
  time.textContent = fmt(gym.remaining);
  time.classList.toggle('countdown', Boolean(timerPrefs.countdown && gym.running && gym.remaining >= 1 && gym.remaining <= 3));
  $('gym-rest-toggle').textContent = tr(gym.running ? 'Pausar' : 'Reanudar');
  $('gym-rest-toggle').disabled = $('gym-rest-skip').disabled = !active;
  $('gym-clock').hidden = !active;
  $('gimnasio').classList.toggle('has-rest', active);
}

function renderGymStats() {
  window.ritmoProgress?.renderPeriod();
  const history = new Map();
  for (const record of gymData.sets) history.set(record.exerciseId, record.name);
  for (const workout of workouts) {
    for (const item of workout.items) if (history.has(item.id)) history.set(item.id, item.name + ' · ' + workout.name);
  }
  const select = $('gym-stats-exercise');
  select.innerHTML = `<option value="">${tr('Todos')}</option>` + [...history].map(([id, name]) =>
    `<option value="${esc(id)}">${esc(name)}</option>`).join('');
  select.value = statsExercise;
  const from = $('gym-stats-from').value;
  const to = $('gym-stats-to').value;
  const groups = new Map();
  for (const record of gymData.sets) {
    if ((statsExercise && record.exerciseId !== statsExercise) ||
        (from && record.date < from) || (to && record.date > to)) continue;
    const key = record.date + ':' + record.exerciseId;
    if (!groups.has(key)) groups.set(key, {date:record.date, name:history.get(record.exerciseId), records:[]});
    groups.get(key).records.push(record);
  }
  const results = $('gym-stats-results');
  if (!groups.size) {
    results.innerHTML = `<p class="card muted">${tr('No hay series en estas fechas.')}</p>`;
    return;
  }
  const number = new Intl.NumberFormat(language);
  const formatDate = new Intl.DateTimeFormat(language, {day:'numeric', month:'short', year:'numeric'});
  const rows = [...groups.values()]
    .sort((a, b) => b.date.localeCompare(a.date) || a.name.localeCompare(b.name))
    .map(({date, name, records}) => {
      let reps = null, seconds = null, peak = null;
      for (const record of records) {
        if (record.reps != null) reps = (reps ?? 0) + record.reps;
        if (record.seconds != null) seconds = (seconds ?? 0) + record.seconds;
        if (record.weight != null) peak = Math.max(peak ?? 0, record.weight);
      }
      const details = records.map(record => {
        const measure = record.reps == null ? number.format(record.seconds) + ' s' : tr('{0} rep.', number.format(record.reps));
        const weight = record.weight == null ? '' : number.format(record.weight) + ' kg · ';
        return `<li>${esc(weight + measure)}</li>`;
      }).join('');
      return `<tr>
        <th scope="row"><details><summary>${esc(name)}</summary><ol>${details}</ol></details></th>
        <td><time datetime="${esc(date)}">${esc(formatDate.format(new Date(date + 'T12:00:00')))}</time></td>
        <td>${number.format(records.length)}</td>
        <td>${reps == null ? '—' : number.format(reps)}</td>
        <td>${seconds == null ? '—' : fmt(seconds)}</td>
        <td>${peak == null ? '—' : number.format(peak)}</td>
      </tr>`;
    }).join('');
  results.innerHTML = `<div class="gym-table-scroll" tabindex="0" role="region" aria-labelledby="gym-stats-title">
    <table aria-labelledby="gym-stats-title">
      <thead><tr>${['Ejercicio','Fecha','Series','Reps.','Duración','Peso máx. (kg)'].map(label =>
        `<th scope="col">${tr(label)}</th>`).join('')}</tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </div>`;
}

let gymWorkoutScroll = 0;
function showGymStats(open) {
  if (open) gymWorkoutScroll = window.scrollY;
  $('gym-workout-view').hidden = open;
  $('gym-stats-view').hidden = !open;
  $('gimnasio').setAttribute('aria-labelledby', open ? 'gym-stats-title' : 'gym-title');
  if (open) {
    $('gym-workout-menu').open = false;
    renderGymStats();
    $('gym-stats-title').focus({preventScroll:true});
  } else {
    $('gym-stats-open').focus({preventScroll:true});
  }
  window.scrollTo(0, open ? 0 : gymWorkoutScroll);
}

function handleGymAction(event) {
  const button = event.target.closest('[data-gym]');
  if (!button) return;
  const items = currentWorkout().items;
  const id = button.closest('[data-exercise]').dataset.exercise;
  const index = items.findIndex(item => item.id === id);
  const item = items[index];
  switch (button.dataset.gym) {
    case 'select':
      selectGymExercise(id);
      renderGym();
      return;
    case 'edit':
      if (gymItem()?.id === id) { stopGymSetTimer(); renderGymSetTimer(); }
      openEditor('gym-item', workoutId, id);
      return;
    case 'remove':
      if (!confirm(tr('¿Quitar «{0}» del entrenamiento? Las series registradas seguirán en Estadísticas.', item.name))) return;
      if (activeGymTimer?.key === gymDraftKey(item)) stopGymSetTimer();
      items.splice(index, 1);
      selectGymExercise(gym.exerciseId);
      break;
    default: {
      const target = index + (button.dataset.gym === 'up' ? -1 : 1);
      if (target < 0 || target >= items.length) return;
      [items[index], items[target]] = [items[target], items[index]];
    }
  }
  write('workouts', workouts);
  renderGym();
}

function renderGymSelect() { $('gym-select').innerHTML=workouts.length?workouts.map(w=>`<option value="${esc(w.id)}">${esc(w.name)}</option>`).join(''):`<option value="">${tr('Crea tu primer entrenamiento')}</option>`;if(!workouts.some(w=>w.id===workoutId))workoutId=workouts[0]?.id||'';$('gym-select').value=workoutId;$('gym-edit').disabled=$('gym-delete').disabled=!workoutId; }
function render() { updateRepeatButtons();renderPom();renderCustomSelect();renderMorning();renderGymSelect();renderGym();$('preset-settings').hidden=mode!=='preset';$('custom-settings').hidden=mode!=='custom';document.querySelectorAll('[data-morning]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.morning===mode))); }

// Templates keep the prescription, never the ID used to track a routine's sets.
function rememberExercises(items) {
  const saved = read('gym_library', []);
  const library = new Map();
  for (const item of [...(Array.isArray(saved) ? saved : []), ...items]) {
    if (!item?.name || RitmoGym.isRemovedExercise(item.name)) continue;
    const {name, sets, rest} = item;
    const type = item.type === 'time' ? 'time' : 'reps';
    const target = type === 'time' ? {seconds:item.seconds} : {reps:item.reps};
    const template = {name, type, sets, rest, ...target};
    const key = [name.trim().toLowerCase(), type, sets, rest, item.seconds ?? item.reps];
    library.set(JSON.stringify(key), template);
  }
  const result = [...library.values()];
  if (JSON.stringify(saved) !== JSON.stringify(result)) write('gym_library', result);
  return result;
}

rememberExercises(workouts.flatMap(workout => workout.items));
const savedExercises = document.createElement('select');
savedExercises.setAttribute('aria-label', tr('Ejercicios guardados'));
$('editor-rows').before(savedExercises);

function prepareExercisePicker(kind) {
  savedExercises.hidden = kind !== 'gym';
  if (savedExercises.hidden) return;
  const templates = rememberExercises(workouts.flatMap(workout => workout.items));
  savedExercises.hidden = !templates.length;
  savedExercises.setAttribute('aria-label', tr('Ejercicios guardados'));
  savedExercises.replaceChildren(new Option(tr('Añadir ejercicio guardado…'), ''));
  templates.sort((a,b) => a.name.localeCompare(b.name, language));
  templates.forEach((item, index) => {
    const target = item.type === 'time' ? item.seconds + ' s' : tr('{0} rep.', item.reps);
    savedExercises.add(new Option(`${item.name} · ${item.sets} × ${target} · ${item.rest} s`, index));
  });
  savedExercises.onchange = () => {
    if (!savedExercises.value) return;
    const template = templates[Number(savedExercises.value)];
    savedExercises.value = '';
    const last = $('editor-rows').lastElementChild;
    if (last && !last.dataset.id && [...last.querySelectorAll('input')].every(input => !input.value)) last.remove();
    addRow(template);
    $('editor-rows').lastElementChild.scrollIntoView({block:'nearest'});
  };
}

function addRow(value = {}) {
  const row = document.createElement('div');
  row.className = 'editor-row';
  row.dataset.id = value.id || '';
  const timed = value.type === 'time';
  row.innerHTML = `<label>${tr('Ejercicio')}<input class="item-name" maxlength="60" required value="${esc(value.name || '')}"></label>
    <div class="grid${editorKind === 'morning' ? '' : ' gym-editor-fields'}">${editorKind === 'morning' ?
      `<label>${tr('Segundos')}<input class="item-seconds" type="number" min="10" max="600" value="${value.seconds || 60}" required></label>` :
      `<label>${tr('Tipo')}<select class="item-type"><option value="reps">${tr('Repeticiones')}</option><option value="time" ${timed ? 'selected' : ''}>${tr('Tiempo')}</option></select></label>
       <label>${tr('Series')}<input class="item-sets" type="number" inputmode="numeric" min="1" max="20" value="${value.sets ?? ''}" required></label>
       <label class="item-target-label"><span></span><input class="item-target" type="number" inputmode="numeric" min="1" required></label>
       <label>${tr('Descanso (s)')}<input class="item-rest" type="number" inputmode="numeric" min="5" max="600" value="${value.rest ?? ''}" required></label>`}</div>
    <button type="button" class="quiet danger remove">${tr('Quitar ejercicio')}</button>`;
  $('editor-rows').append(row);
  const remove = row.querySelector('.remove');
  remove.hidden = editorKind === 'gym-item';
  remove.onclick = () => {
    if (editorKind === 'morning' || !row.dataset.id ||
        confirm(tr('¿Quitar este ejercicio? Las series registradas seguirán en Estadísticas.'))) row.remove();
  };
  if (editorKind === 'morning') {
    row.querySelector('.grid').insertAdjacentHTML('beforeend', '<label>' + tr('Pausa posterior (s)') + '<input class="item-pause" type="number" min="0" max="600" required></label>');
    row.querySelector('.item-pause').value = value.pause ?? (value.seconds ? 10 : 0);
    for (const up of [true, false]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'quiet';
      button.textContent = tr(up ? 'Subir' : 'Bajar');
      button.onclick = () => {
        const other = up ? row.previousElementSibling : row.nextElementSibling;
        if (other) row.parentElement.insertBefore(up ? row : other, up ? other : row);
      };
      row.insertBefore(button, remove);
    }
    return;
  }
  const type = row.querySelector('.item-type');
  const target = row.querySelector('.item-target');
  const values = {reps:value.reps ?? '', time:value.seconds ?? ''};
  let previousType = type.value;
  function updateTarget() {
    const isTime = type.value === 'time';
    row.querySelector('.item-target-label span').textContent = tr(isTime ? 'Duración (s)' : 'Repeticiones');
    target.max = isTime ? 86400 : 999;
    target.value = values[type.value];
  }
  type.onchange = () => {
    values[previousType] = target.value;
    previousType = type.value;
    updateTarget();
  };
  updateTarget();
}

function openEditor(kind, id = null, itemId = null) {
  editorKind = kind;
  editingId = id;
  const single = kind === 'gym-item';
  const existing = (kind === 'morning' ? custom : workouts).find(record => record.id === id);
  const title = kind === 'morning' ? (existing ? 'Editar rutina' : 'Crear rutina') :
    (existing ? 'Editar entrenamiento' : 'Crear entrenamiento');
  $('editor-title').textContent = tr(single ? 'Editar ejercicio' : title);
  $('editor-name').value = existing?.name || '';
  $('editor-name').disabled = single;
  $('editor-name').parentElement.hidden = single;
  $('add-row').hidden = single;
  $('editor-rows').replaceChildren();
  prepareExercisePicker(kind);
  const items = single ? existing.items.filter(item => item.id === itemId) : existing?.items || [{}];
  items.forEach(addRow);
  $('editor').showModal();
}

function saveEditor(event) {
  event.preventDefault();
  const isMorning = editorKind === 'morning';
  const single = editorKind === 'gym-item';
  const name = $('editor-name').value.trim();
  const items = [...$('editor-rows').children].map(row => {
    const field = suffix => row.querySelector('.item-' + suffix).value;
    const item = {name:field('name').trim()};
    if (isMorning) return {...item, seconds:Number(field('seconds')),pause:Number(field('pause'))};
    const type = field('type');
    return {...item, id:row.dataset.id || makeId(), type, sets:Number(field('sets')),
      [type === 'time' ? 'seconds' : 'reps']:Number(field('target')), rest:Number(field('rest'))};
  });
  if ((!single && !name) || items.some(item => !item.name)) {
    alert(tr('Introduce un nombre para cada campo.'));
    return;
  }
  if (items.some(item => RitmoGym.isRemovedExercise(item.name))) {
    alert(tr('Introduce un nombre de ejercicio válido.'));
    return;
  }
  if (!items.length && (isMorning || !editingId)) {
    alert(tr('Añade al menos un ejercicio.'));
    return;
  }
  if (single) {
    const workout = currentWorkout();
    const index = workout.items.findIndex(item => item.id === items[0].id);
    workout.items[index] = items[0];
    gymDrafts.delete(gym.sessionId + ':' + items[0].id);
    write('workouts', workouts);
  } else {
    const list = isMorning ? custom : workouts;
    const id = editingId || makeId();
    const index = list.findIndex(record => record.id === id);
    const record = {id, name, items};
    if (index >= 0) list[index] = record;
    else list.push(record);
    if (isMorning) {
      customId = id;
      mode = 'custom';
      write('routines', custom);
      resetMorning();
    } else {
      const changedWorkout = workoutId !== id;
      workoutId = id;
      write('workouts', workouts);
      if (changedWorkout) resetGym();
      else {
        for (const item of items) gymDrafts.delete(gym.sessionId + ':' + item.id);
        selectGymExercise(gym.exerciseId);
      }
    }
  }
  if (!isMorning) rememberExercises(items);
  $('editor').close();
  render();
}

function deleteSelected(kind) {
  const isMorning = kind === 'morning';
  const list = isMorning ? custom : workouts;
  const id = isMorning ? customId : workoutId;
  const routine = list.find(entry => entry.id === id);
  if (!routine) return;
  const question = isMorning ? '¿Eliminar la rutina «{0}»?' : '¿Eliminar «{0}»? Las series registradas seguirán en Estadísticas.';
  if (!confirm(tr(question,routine.name))) return;
  const remaining = list.filter(entry => entry.id !== id);
  try {
    localStorage.setItem(isMorning ? 'ritmo_routines' : 'ritmo_workouts',JSON.stringify(remaining));
  } catch {
    alert(tr('No se pudieron guardar los cambios. Libera espacio y vuelve a intentarlo.'));
    return;
  }
  if (isMorning) {
    custom = remaining;
    customId = remaining[0]?.id || '';
    resetMorning();
  } else {
    workouts = remaining;
    workoutId = remaining[0]?.id || '';
    resetGym();
    window.dispatchEvent(new CustomEvent('ritmo:gym-change'));
  }
  render();
}

document.querySelector('.tabs').onclick=e=>{const tab=e.target.closest('[data-tab]');if(tab)showTab(tab.dataset.tab);};
document.querySelector('.shell').onclick = async event => {
  const button = event.target.closest('button');
  const owner = button?.dataset.clock || button?.dataset.reset;
  if (!owner) return;
  const timer = timers()[owner];
  const reset = { pom:resetPom, morning:resetMorning, gym:resetGym }[owner];
  if (button.dataset.reset) {
    reset();
    return;
  }
  if (timer.nativeToken) await syncNative(owner, timer);
  if (timers()[owner] !== timer) return;
  if (timer.running) pause(timer);
  else if (timer.done) reset();
  else start(timer);
  render();
};
document.querySelectorAll('[data-morning]').forEach(button => {
  button.onclick = () => {
    if (mode === button.dataset.morning) return;
    pause(morning);
    mode = button.dataset.morning;
    resetMorning();
    render();
  };
});
$('morning-start-mode').value = morningStartMode();
$('morning-start-mode').onchange = event => {
  settings.morningStart = event.target.value;
  write('settings',settings);
};
for(const [id,key,min,max] of [['work-min','work',1,180],['break-min','rest',1,60],['cycles','cycles',1,20]]){$(id).value=settings[key];$(id).onchange=()=>{settings[key]=safe($(id).value,min,max,settings[key]);$(id).value=settings[key];write('settings',settings);};}
$('pom-reset').onclick=resetPom;$('morning-mode').value=settings.morningMode;$('morning-length').value=String(settings.length);
$('morning-mode').onchange=()=>{settings.morningMode=$('morning-mode').value;variation=0;write('settings',settings);resetMorning();};
$('morning-length').onchange=()=>{settings.length=Number($('morning-length').value);variation=0;write('settings',settings);resetMorning();};
$('change-session').onclick=()=>{variation++;resetMorning();};$('custom-select').onchange=()=>{customId=$('custom-select').value;resetMorning();};
$('new-routine').onclick=()=>openEditor('morning');$('edit-routine').onclick=()=>openEditor('morning',customId);$('delete-routine').onclick=()=>deleteSelected('morning');
$('gym-start').onclick = () => resetGym(true);
$('gym-select').onchange = () => {
  workoutId = $('gym-select').value;
  resetGym();
  window.dispatchEvent(new Event('ritmo:gym-change'));
};
$('gym-new').onclick=()=>openEditor('gym');$('gym-edit').onclick=()=>openEditor('gym',workoutId);$('gym-delete').onclick=()=>deleteSelected('gym');
$('gym-exercises').onclick = event => {
  if (event.target.closest('[data-set-timer]')) handleGymSetTimer(event);
  else handleGymAction(event);
};
$('gym-exercises').oninput = event => {
  const form = event.target.closest('#gym-set-form');
  if (!form) return;
  const key = gymDraftKey(gymItem());
  const draft = gymDrafts.get(key) || {};
  Object.assign(draft, {weight:form.elements.weight.value, measurement:form.elements.measurement.value});
  gymDrafts.set(key, draft);
};
$('gym-exercises').onchange = event => {
  if (event.target.id !== 'gym-set-mode') return;
  const item = gymItem();
  const key = gymDraftKey(item);
  const draft = gymDrafts.get(key) || {};
  draft.mode = event.target.value;
  draft.timer = null;
  gymDrafts.set(key, draft);
  renderGymSetTimer();
};
$('gym-exercises').onsubmit = event => {
  event.preventDefault();
  completeSet(event.target);
};
$('gym-rest-toggle').onclick = () => {
  if (gym.running) pause(gym);
  else if (gym.remaining > 0) start(gym);
  renderGymClock();
};
$('gym-rest-skip').onclick = () => {
  pause(gym);
  gym.remaining = 0;
  clearActive('gym');
  renderGymClock();
};
$('gym-restart').onclick = () => {
  if (confirm(tr('¿Empezar una sesión nueva? Las series registradas seguirán en Estadísticas.'))) resetGym(true);
};
$('gym-stats-open').onclick = () => showGymStats(true);
$('gym-stats-back').onclick = () => showGymStats(false);
// Import user-owned workout files locally; never send the source file to the server.
const workoutFileInput = document.createElement('input');
workoutFileInput.type = 'file';
workoutFileInput.accept = '.json,application/json';
workoutFileInput.hidden = true;
document.body.append(workoutFileInput);
$('gym-import').onclick = () => workoutFileInput.click();
workoutFileInput.onchange = async () => {
  const file = workoutFileInput.files?.[0];
  workoutFileInput.value = '';
  if (!file) return;
  try {
    if (file.size > 2000000) throw Error('Archivo demasiado grande.');
    const data = JSON.parse(await file.text());
    const incoming = data.workouts;
    const validText = (v,max) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
    const validInt = (v,min,max) => Number.isInteger(v) && v >= min && v <= max;
    if (!Array.isArray(incoming) || !incoming.length || incoming.length > 500) throw Error('Formato no válido.');
    const ids = new Set();
    const records = incoming.map(w => {
      if (!w || !validText(w.id,500) || ids.has(w.id) || !validText(w.name,50) || !Array.isArray(w.items) || !w.items.length || w.items.length > 200) throw Error('Entrenamiento no válido.');
      ids.add(w.id);
      const itemIds = new Set();
      const items = w.items.map(i => {
        if (!i || !validText(i.id,500) || itemIds.has(i.id) || !validText(i.name,60) || RitmoGym.isRemovedExercise(i.name) || !['time','reps'].includes(i.type) || !validInt(i.sets,1,20) || !validInt(i.rest,5,600) || !(i.type === 'time' ? validInt(i.seconds,1,86400) : validInt(i.reps,1,999))) throw Error('Ejercicio no válido.');
        itemIds.add(i.id);
        return {id:i.id,name:i.name,type:i.type,sets:i.sets,rest:i.rest,...(i.type === 'time' ? {seconds:i.seconds} : {reps:i.reps})};
      });
      return {id:w.id,name:w.name,items};
    });
    const additions = records.filter(w => !workouts.some(existing => existing.id === w.id));
    if (!additions.length) { alert(tr('Estos entrenamientos ya existen.')); return; }
    if (workouts.length + additions.length > 500) throw Error('Límite de entrenamientos alcanzado.');
    if (!confirm(tr('Entrenamientos nuevos: {0}. ¿Añadirlos sin modificar los existentes?', additions.length))) return;
    const merged = [...workouts,...additions];
    localStorage.setItem('ritmo_workouts',JSON.stringify(merged));
    workouts = merged;
    rememberExercises(additions.flatMap(workout => workout.items));
    window.dispatchEvent(new CustomEvent('ritmo:gym-change'));
    workoutId = additions[0].id;
    resetGym();
    render();
  } catch (error) {
    const reason = error.name === 'QuotaExceededError' ? 'No se pudieron guardar los cambios. Libera espacio y vuelve a intentarlo.'
      : error.message === 'Archivo demasiado grande.' ? 'El archivo supera los 2 MB.'
      : error.message === 'Límite de entrenamientos alcanzado.' ? 'El máximo es de 500 entrenamientos.'
      : 'Selecciona un archivo JSON de entrenamientos válido de Ritmo.';
    alert(tr(reason));
   }
};

const gymMenu = $('gym-workout-menu');
document.addEventListener('click', event => {
  if (!gymMenu.contains(event.target) || event.target.closest('.gym-menu-panel button')) gymMenu.open = false;
});
$('gym-stats-exercise').onchange = event => {
  statsExercise = event.target.value;
  renderGymStats();
};
$('gym-stats-from').onchange = $('gym-stats-to').onchange = renderGymStats;
$('editor-form').onsubmit=saveEditor;$('add-row').onclick=()=>addRow();$('editor-close').onclick=$('editor-cancel').onclick=()=>$('editor').close();
for (const owner of timerOwners) $(owner + '-repeat').onclick = () => repeatSession(owner);
document.querySelectorAll('[data-history]').forEach(button => {
  button.onclick = () => openHistory(button.dataset.history);
});
for (const [id, key, defaultValue] of [
  ['auto-pom', 'autoPom', false], ['auto-morning', 'autoMorning', false],
  ['exercise-countdown', 'countdown', true], ['timer-vibration', 'vibration', false]
]) {
  timerPrefs[key] ??= defaultValue;
  $(id).checked = timerPrefs[key];
  $(id).onchange = () => {
    timerPrefs[key] = $(id).checked;
    write('timerPrefs', timerPrefs);
  };
}

function refreshClock() {
  tickGymSetTimer();
  for (const [owner, timer] of Object.entries(timers())) tick(owner, timer);
  if (section === 'pomodoro') renderPom();
  if (section === 'despertar') renderMorning();
  if (section === 'gimnasio') renderGymClock();
}

async function syncActive() {
  await Promise.all(Object.entries(timers()).map(([owner, timer]) => syncNative(owner, timer)));
  refreshClock();
}

document.addEventListener('DOMContentLoaded', () => {
  resetPom();
  resetMorning();
  resetGym(false, false);
  showTab(section);
  restoreActive();
  setInterval(refreshClock, 250);
  setInterval(() => { if (!document.hidden) syncActive(); }, 750);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) syncActive(); });
  if (!window.ritmoAlerts?.available && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }
});
