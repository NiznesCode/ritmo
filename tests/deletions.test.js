import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import '../web/gym-core.js';

const source = readFileSync(new URL('../web/progress.js',import.meta.url),'utf8');
const syncFunction = source.slice(source.indexOf('  async function syncNow('),source.indexOf('  function persistSyncState('));
const scheduler = source.slice(source.indexOf('  function resetAutomaticSyncDelay('),source.indexOf('  function messageFor('));
const initial = {
  workouts:[{id:'a',name:'A'},{id:'b',name:'B'}],
  sets:[{id:'set-a',sessionId:'session-a'},{id:'set-b',sessionId:'session-b'}],
  sessions:[{id:'session-a'},{id:'session-b'}]
};

function device(local, cloud, workoutId, engaged, environment = {}) {
  return runInNewContext(syncFunction+scheduler+`
    let busy = false, syncQueued = false, connectionEpoch = 0;
    let deletingAccount = false, applying = false, retryTimer;
    let syncFailureCount = 0, automaticSyncAfter = 0;
    let saved = {base:initial};
    const account = {uid:'test'};
    const gym = {engaged, sessionId:'session-'+workoutId, remaining:0};
    const activeGymTimer = null, ready = () => true, training = () => true;
    const snapshot = () => local;
    const persistSyncState = () => {};
    const renderLastSync = () => {};
    let preserved, message;
    const status = text => { message = text; };
    const messageFor = (_, fallback) => fallback;
    const importSnapshot = (value, preserve) => { local = value; preserved = preserve; };
    const box = {}, $ = () => box;
    ({syncNow, queueSync, state:() => ({local, preserved, message, lastSyncedAt:saved.lastSyncedAt}), endWorkout:() => {gym.engaged = false;}})
  `, {core:globalThis.RitmoGym, local, cloud, initial, workoutId, engaged,...environment});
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

test('automatic sync skips offline requests and backs off after a transient failure', async () => {
  const navigator = {onLine:false};
  let scheduled, reads = 0, offlineError = true;
  const clock = {now:() => 1000};
  const cloud = {read:async () => {
    reads++;
    if (offlineError) throw Object.assign(new Error('Network unavailable'),{code:'unavailable'});
    return {snapshot:initial};
  }};
  const app = device(initial,cloud,'b',false,{
    navigator,Date:clock,document:{hidden:false},
    setTimeout:(callback,ms) => {scheduled = {callback,ms};},
    clearTimeout:() => {scheduled = undefined;}
  });
  app.queueSync();
  assert.equal(scheduled,undefined);
  navigator.onLine = true;
  app.queueSync();
  assert.equal(scheduled.ms,1200);
  await scheduled.callback();
  assert.equal(reads,1);
  assert.equal(scheduled.ms,15000);
  await scheduled.callback();
  assert.equal(reads,2);
  assert.equal(scheduled.ms,30000);

  // The user's manual action can recover before the automatic delay expires.
  offlineError = false;
  await app.syncNow();
  assert.equal(reads,3);
  app.queueSync();
  assert.equal(scheduled.ms,1200);
});

test('deleting a Gym account keeps its local records out of the next account', async () => {
  const formHandler = source.slice(source.indexOf("  $('gym-delete-account-form').onsubmit"),source.indexOf("  $('gym-sync-now').onclick"));
  const updateAccount = source.slice(source.indexOf('  async function updateAccount('),source.indexOf('  function refreshSubmit('));
  const storage = new Map();
  const app = runInNewContext(`
    let account = {uid:'first',emailVerified:true}, saved = {uid:'first',projectId:'demo',base:initial};
    let closingUid, deletingAccount, connectionEpoch = 0, retryTimer, logoutCount = 0, syncCount = 0;
    const cloud = {projectId:'demo',deleteAccount:async () => {},logout:async () => {logoutCount++;}};
    const elements = {'gym-delete-password':{value:'dummy'},'settings-dialog':{open:false}};
    const $ = id => elements[id] ??= {};
    const workouts = initial.workouts, gymData = {sets:initial.sets}, sessionHistory = {gym:initial.sessions};
    const accessStatus = () => {}, status = () => {}, refreshConnection = () => {}, showMode = () => {};
    const showDeleteAccount = () => {}, clearTimeout = () => {}, resetAutomaticSyncDelay = () => {};
    const queueSync = () => { if (account && account.uid !== closingUid) syncCount++; };
    let deletion;
    const accountAction = action => { deletion = action(); };
    const persistSyncState = value => storage.set('ritmo_gym_firebase_sync',JSON.stringify(value));
    const localStorage = {removeItem:key => storage.delete(key)};
    ${formHandler}
    ${updateAccount}
    ({deleteAccount:() => { $('gym-delete-account-form').onsubmit({preventDefault(){}}); return deletion; }, updateAccount,
      reload:() => {saved = JSON.parse(storage.get('ritmo_gym_firebase_sync') ?? 'null');},
      state:() => ({account,logoutCount,syncCount,workoutCount:workouts.length})})
  `,{storage,initial});

  await app.deleteAccount();
  assert.deepEqual(JSON.parse(storage.get('ritmo_gym_firebase_sync')), {uid:'first',projectId:'demo',base:null});
  app.reload();
  await app.updateAccount({uid:'second',emailVerified:true});
  assert.equal(app.state().account,null);
  assert.equal(app.state().logoutCount,1);
  assert.equal(app.state().syncCount,0);
  assert.equal(app.state().workoutCount,initial.workouts.length);
});
