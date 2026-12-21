import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import '../web/gym-core.js';

const source = readFileSync(new URL('../web/progress.js',import.meta.url),'utf8');
const syncFunction = source.slice(source.indexOf('  async function syncNow('),source.indexOf('  function persistSyncState('));
const initial = {
  workouts:[{id:'a',name:'A'},{id:'b',name:'B'}],
  sets:[{id:'set-a',sessionId:'session-a'},{id:'set-b',sessionId:'session-b'}],
  sessions:[{id:'session-a'},{id:'session-b'}]
};

function device(local, cloud, workoutId, engaged) {
  return runInNewContext(syncFunction+`
    let busy = false, syncQueued = false, connectionEpoch = 0;
    let deletingAccount = false;
    let saved = {base:initial};
    const account = {uid:'test'};
    const gym = {engaged, sessionId:'session-'+workoutId, remaining:0};
    const activeGymTimer = null, ready = () => true, training = () => true;
    const snapshot = () => local;
    const persistSyncState = () => {};
    const renderLastSync = () => {};
    let preserved, message;
    const status = text => { message = text; };
    const importSnapshot = (value, preserve) => { local = value; preserved = preserve; };
    const box = {}, $ = () => box;
    ({syncNow, state:() => ({local, preserved, message, lastSyncedAt:saved.lastSyncedAt}), endWorkout:() => {gym.engaged = false;}})
  `, {core:globalThis.RitmoGym, local, cloud, initial, workoutId, engaged});
}

test('a deletion reaches another device during an unrelated workout and retains the series', async () => {
  let remote = {revision:1,snapshot:initial};
  const cloud = {
    read:async () => remote,
    save:async (uid,revision,snapshot) => {
      assert.equal(revision,remote.revision);
      return remote = {revision:revision+1,snapshot};
    }
  };
  const mobile = device({...initial,workouts:[initial.workouts[1]]},cloud,'b',false);
  const web = device(initial,cloud,'b',true);
  const active = device(initial,cloud,'a',true);

  await mobile.syncNow();
  await web.syncNow();
  assert.equal(remote.revision,2);
  assert.equal(JSON.stringify(web.state().local),JSON.stringify({...initial,workouts:[initial.workouts[1]]}));
  assert.equal(web.state().preserved,true);
  assert.ok(Number.isFinite(web.state().lastSyncedAt));

  await active.syncNow();
  assert.equal(active.state().local.workouts.length,2);
  assert.match(active.state().message,/se retomará/);
  assert.equal(active.state().lastSyncedAt,undefined);
  active.endWorkout();
  await active.syncNow();
  assert.equal(active.state().local.workouts.length,1);
  assert.equal(active.state().local.sets.length,2);
});
