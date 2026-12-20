/* Shared by the browser and the optional service. No other Ritmo data belongs here. */
(function (root) {
  'use strict';
  const dateKey = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  function periodRange(value, mode) {
    const start = new Date(value + 'T12:00:00');
    if (!Number.isFinite(+start)) throw new Error('Fecha inválida');
    if (mode === 'month') start.setDate(1);
    else start.setDate(start.getDate() - (start.getDay() + 6) % 7);
    const end = new Date(start);
    if (mode === 'month') end.setMonth(end.getMonth()+1, 0);
    else end.setDate(end.getDate()+6);
    return {from:dateKey(start), to:dateKey(end)};
  }
  function shiftPeriod(value, mode, amount) {
    const date = new Date(periodRange(value, mode).from + 'T12:00:00');
    if (mode === 'month') date.setMonth(date.getMonth()+amount);
    else date.setDate(date.getDate()+7*amount);
    return dateKey(date);
  }
  function summarize(sets, from, to) {
    const records = sets.filter(set => set.date >= from && set.date <= to);
    return {
      sessions:new Set(records.map(set => set.sessionId)).size,
      days:new Set(records.map(set => set.date)).size,
      sets:records.length,
      reps:records.reduce((n,set) => n+(set.reps ?? 0),0),
      seconds:records.reduce((n,set) => n+(set.seconds ?? 0),0),
      withWeight:records.filter(set => set.weight != null).length
    };
  }
  function weeklyText(snapshot, from, to) {
    const s = summarize(snapshot.sets, from, to);
    return `Tu registro de Gimnasio del ${from} al ${to}.\n\n` +
      `Hay ${s.sessions} sesiones con series registradas en ${s.days} días. ` +
      `Registraste ${s.sets} series, ${s.reps} repeticiones y ${s.seconds} segundos de ejercicios por tiempo. ` +
      `En ${s.withWeight} series anotaste un peso.\n\n` +
      'Estas cifras describen los registros guardados en Ritmo.';
  }
  const emptySnapshot = () => ({workouts:[], sets:[], sessions:[]});
  const removedExerciseNames = new Set(['culo con caca', 'caca con culo']);

  function isRemovedExercise(name) {
    return typeof name === 'string' &&
      removedExerciseNames.has(name.normalize('NFKC').trim().replace(/\s+/gu,' ').toLowerCase());
  }

  function withoutRemovedExercises(items) {
    if (!Array.isArray(items) || !items.some(item => isRemovedExercise(item.name))) return items;
    return items.filter(item => !isRemovedExercise(item.name));
  }

  function cleanRoutines(routines) {
    let changed = false;
    const result = routines.map(routine => {
      const items = withoutRemovedExercises(routine.items);
      if (items === routine.items) return routine;
      changed = true;
      return {...routine,items};
    });
    return changed ? result : routines;
  }

  function cleanGymHistory(history) {
    return history.flatMap(entry => {
      const sets = withoutRemovedExercises(entry.sets);
      if (sets === entry.sets) return [entry];
      return sets.length ? [{...entry,sets}] : [];
    });
  }

  function cleanSnapshot(snapshot) {
    if (!snapshot) return snapshot;
    const workouts = cleanRoutines(snapshot.workouts);
    const sets = withoutRemovedExercises(snapshot.sets);
    if (sets === snapshot.sets && workouts === snapshot.workouts) return snapshot;
    const remaining = new Set(sets.map(set => set.sessionId));
    const emptied = new Set(snapshot.sets
      .filter(set => isRemovedExercise(set.name) && !remaining.has(set.sessionId))
      .map(set => set.sessionId));
    return {workouts,sets,sessions:snapshot.sessions.filter(s => !emptied.has(s.id))};
  }
  // Three-way merge: concurrent additions survive; deletions are compared with the last common base.
  // A conflict never silently chooses one device's routine.
  function mergeSnapshots(base, local, remote, prefer = null) {
    base ||= emptySnapshot();
    const result = emptySnapshot(), conflicts = [];
    const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
    for (const kind of Object.keys(result)) {
      const maps = [base,local,remote].map(s => new Map(s[kind].map(row => [row.id,row])));
      for (const id of new Set(maps.flatMap(m => [...m.keys()]))) {
        const [b,l,r] = maps.map(m => m.get(id));
        let value;
        if (same(l,r)) value = l;
        else if (same(l,b)) value = r;
        else if (same(r,b)) value = l;
        else {
          conflicts.push({kind,id});
          value = prefer === 'remote' ? r : l;
        }
        if (value !== undefined) result[kind].push(value);
      }
      result[kind].sort((a,b) => a.id.localeCompare(b.id));
    }
    return {snapshot:result, conflicts};
  }
  function affectsWorkout(before, after, workoutId, sessionId) {
    const workout = snapshot => snapshot.workouts.find(row => row.id === workoutId);
    if (JSON.stringify(workout(before)) !== JSON.stringify(workout(after))) return true;
    const sets = snapshot => snapshot.sets.filter(row => row.sessionId === sessionId)
      .sort((a,b) => a.id.localeCompare(b.id));
    return JSON.stringify(sets(before)) !== JSON.stringify(sets(after));
  }
  root.RitmoGym = {dateKey, periodRange, shiftPeriod, summarize, weeklyText, emptySnapshot, mergeSnapshots, affectsWorkout,
    isRemovedExercise, withoutRemovedExercises, cleanRoutines, cleanGymHistory, cleanSnapshot};
})(globalThis);
