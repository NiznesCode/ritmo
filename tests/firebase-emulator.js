import assert from 'node:assert/strict';
import {initializeApp} from 'firebase/app';
import {initializeAuth,connectAuthEmulator,signInWithEmailAndPassword,confirmPasswordReset} from 'firebase/auth';
import {getFirestore,connectFirestoreEmulator,doc,getDoc,setDoc,deleteDoc} from 'firebase/firestore/lite';
import {createRitmoCloud} from '../client/firebase-client.js';

const projectId = 'demo-ritmo';
const emulator = {auth:'http://127.0.0.1:9099',host:'127.0.0.1',firestorePort:8080};
const config = {projectId,apiKey:'demo-api-key',authDomain:'localhost'};
const app = name => createRitmoCloud(config,{appName:name,emulator});
const first=app('first'), second=app('second');
const email='ritmo@example.test', password='Ritmo-test-2026';
const user=await first.register({email,password,alias:'Una persona'});
assert.equal(user.displayName,'Una persona');
await assert.rejects(first.read(user.uid));
await first.verifyEmail();
const response=await fetch(emulator.auth+'/emulator/v1/projects/'+projectId+'/oobCodes');
const {oobCodes}=await response.json();
const url=oobCodes.find(entry=>entry.email===email)?.oobLink;
assert.ok(url,'The emulator captured the verification email');
await fetch(url);
assert.equal((await first.refreshUser()).emailVerified,true);
const original={workouts:[{id:'one',name:'Rutina piloto',items:[]}],sets:[],sessions:[]};
await first.save(user.uid,0,original);
assert.equal((await second.login(email,password)).uid,user.uid);
assert.deepEqual((await second.read(user.uid)).snapshot,original);
await assert.rejects(second.save(user.uid,0,original),{status:409});
const updated=structuredClone(original);
updated.workouts[0].items.push({id:'squat',name:'Sentadilla',type:'reps',reps:10,sets:3,rest:60});
updated.sets.push({id:'set1',workoutId:'one',exerciseId:'squat',reps:10,weight:20});
await second.save(user.uid,1,updated);
assert.deepEqual((await first.read(user.uid)).snapshot,updated);
await assert.rejects(first.save(user.uid,1,original),{status:409});
await assert.rejects(first.save(user.uid,2,{...updated,padding:'é'.repeat(400000)}),/supera el tamaño/);
assert.deepEqual((await second.read(user.uid)).snapshot,updated);
await first.logout();
await assert.rejects(first.read(user.uid));

// Use a direct Firestore client to test server-side authorization independently of the app.
const other=app('other');
const outsiderEmail='outside@example.test';
await other.register({email:outsiderEmail,password,alias:'Otra persona'});
const thirdApp=initializeApp(config,'raw');
const auth=initializeAuth(thirdApp,{});
connectAuthEmulator(auth,emulator.auth,{disableWarnings:true});
const database=getFirestore(thirdApp);
connectFirestoreEmulator(database,emulator.host,emulator.firestorePort);
const stranger=await signInWithEmailAndPassword(auth,outsiderEmail,password);
const protectedDoc=doc(database,'gymAccounts',user.uid);
await assert.rejects(getDoc(protectedDoc),{code:'permission-denied'});
await assert.rejects(setDoc(doc(database,'gymAccounts',stranger.user.uid),{revision:1,payload:'{}'}),{code:'permission-denied'});
await assert.rejects(deleteDoc(protectedDoc),{code:'permission-denied'});
await assert.rejects(setDoc(doc(database,'closedGymAccounts',user.uid),{closed:true}),{code:'permission-denied'});

await first.login(email,password);
await assert.rejects(first.deleteAccount(user.uid,'wrong-password'));
assert.deepEqual((await first.read(user.uid)).snapshot,updated);
await assert.rejects(first.deleteAccount(stranger.user.uid,password));
await first.deleteAccount(user.uid,password);
await assert.rejects(first.login(email,password));
await assert.rejects(second.save(user.uid,0,updated));

// Inspect the emulator as owner to distinguish a deleted document from one hidden by rules.
const documents = 'http://127.0.0.1:8080/v1/projects/'+projectId+'/databases/(default)/documents/';
const inspect = path => fetch(documents+path,{headers:{Authorization:'Bearer owner'}});
assert.equal((await inspect('gymAccounts/'+user.uid)).status,404);
const closure=await inspect('closedGymAccounts/'+user.uid);
assert.equal(closure.status,200);
assert.deepEqual((await closure.json()).fields,{closed:{booleanValue:true}});

// Verify recovery end to end using the out-of-band code captured by the emulator.
await other.logout();
await other.resetPassword(outsiderEmail);
const resetResponse=await fetch(emulator.auth+'/emulator/v1/projects/'+projectId+'/oobCodes');
const resetCodes=(await resetResponse.json()).oobCodes;
const resetLink=resetCodes.find(entry=>entry.email===outsiderEmail && entry.requestType==='PASSWORD_RESET')?.oobLink;
assert.ok(resetLink,'The emulator captured the recovery email');
const resetCode=new URL(resetLink).searchParams.get('oobCode');
assert.ok(resetCode,'The recovery link contains an out-of-band code');
const newPassword='Ritmo-test-recovery-2026';
await confirmPasswordReset(auth,resetCode,newPassword);
await assert.rejects(other.login(outsiderEmail,password),{code:'auth/wrong-password'});
assert.equal((await other.login(outsiderEmail,newPassword)).uid,stranger.user.uid);
await assert.rejects(confirmPasswordReset(auth,resetCode,password));

// An account that has not verified its email can also be deleted.
await other.deleteAccount(stranger.user.uid,newPassword);
await assert.rejects(other.login(outsiderEmail,password));
console.log('Firebase: verificación, recuperación de datos entre sesiones, revisiones y aislamiento comprobados.');
console.log('Firebase: borrado de cuenta y documento, rechazo de contraseña errónea y bloqueo de escrituras posteriores comprobados.');
console.log('Firebase: recuperación de contraseña, código de un solo uso y límite por bytes comprobados.');
