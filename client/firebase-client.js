import {initializeApp} from 'firebase/app';
import {
  initializeAuth, browserLocalPersistence, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail,
  updateProfile, onAuthStateChanged, reload, signOut, connectAuthEmulator
} from 'firebase/auth';
import {getFirestore, doc, getDoc, runTransaction, connectFirestoreEmulator} from 'firebase/firestore/lite';

export function createRitmoCloud(configuration, {emulator, appName} = {}) {
  const app = initializeApp(configuration,appName);
  const auth = initializeAuth(app, emulator ? {} : {persistence:browserLocalPersistence});
  auth.languageCode = 'es';
  const database = getFirestore(app);
  if (emulator) {
    connectAuthEmulator(auth,emulator.auth,{disableWarnings:true});
    connectFirestoreEmulator(database,emulator.host,emulator.firestorePort);
  }

  const authUser = uid => {
    const user = auth.currentUser;
    if (!user?.emailVerified || user.uid !== uid) throw new Error('Vuelve a iniciar sesión con tu correo verificado.');
    return user;
  };
  const gymDocument = uid => {
    authUser(uid);
    return doc(database, 'gymAccounts', uid);
  };
  const decode = document => document.exists()
    ? {revision:document.data().revision, snapshot:JSON.parse(document.data().payload)}
    : {revision:0, snapshot:{workouts:[],sets:[],sessions:[]}};

  return {
    projectId:configuration.projectId,
    observe: callback => onAuthStateChanged(auth, callback),
    async register({email,password,alias}) {
      const {user} = await createUserWithEmailAndPassword(auth,email,password);
      await updateProfile(user,{displayName:alias});
      return user;
    },
    async login(email,password) {
      return (await signInWithEmailAndPassword(auth,email,password)).user;
    },
    verifyEmail: () => sendEmailVerification(auth.currentUser),
    resetPassword: email => sendPasswordResetEmail(auth,email),
    async refreshUser() {
      const user = auth.currentUser;
      if (!user) return null;
      await reload(user);
      if (user.emailVerified) await user.getIdToken(true);
      return user;
    },
    logout: () => signOut(auth),
    async read(uid) { return decode(await getDoc(gymDocument(uid))); },
    async save(uid,revision,snapshot) {
      const reference = gymDocument(uid);
      const payload = JSON.stringify(snapshot);
      if (new TextEncoder().encode(payload).length > 800000)
        throw new Error('El historial supera el tamaño de sincronización de esta versión. Puedes exportar una copia de Gimnasio.');
      return runTransaction(database,async transaction => {
        const current = decode(await transaction.get(reference));
        authUser(uid);
        if (current.revision !== revision) throw Object.assign(new Error('Hay cambios de otro dispositivo.'),{status:409});
        transaction.set(reference,{revision:revision+1,payload});
        return {revision:revision+1,snapshot};
      });
    }
  };
}

if (typeof window !== 'undefined') window.createRitmoCloud = createRitmoCloud;
