import {initializeApp} from 'firebase/app';
import {
  initializeAuth, browserLocalPersistence, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail,
  updateProfile, onAuthStateChanged, reload, signOut, connectAuthEmulator,
  deleteUser, EmailAuthProvider, reauthenticateWithCredential
} from 'firebase/auth';
import {getFirestore, doc, getDoc, runTransaction, writeBatch, connectFirestoreEmulator} from 'firebase/firestore/lite';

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
    async deleteAccount(uid,password) {
      const user = auth.currentUser;
      if (!user?.email || user.uid !== uid) throw new Error('Vuelve a iniciar sesión para eliminar tu cuenta.');
      await reauthenticateWithCredential(user,EmailAuthProvider.credential(user.email,password));
      await user.getIdToken(true);
      if (auth.currentUser !== user) throw new Error('Vuelve a iniciar sesión para eliminar tu cuenta.');

      // Remove the Gym data and block writes from all other sessions atomically.
      const batch = writeBatch(database);
      batch.set(doc(database,'closedGymAccounts',uid),{closed:true});
      batch.delete(doc(database,'gymAccounts',uid));
      await batch.commit();
      try {
        await deleteUser(user);
      } catch (error) {
        // A retry can safely repeat the Firestore batch before deleting the login.
        if (error.code !== 'auth/user-not-found') {
          throw Object.assign(new Error('Los datos de Gimnasio en Firebase se han eliminado. Vuelve a intentar eliminar la cuenta.'),{cloudDataDeleted:true});
        }
      }
    },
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
