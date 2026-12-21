(() => {
  'use strict';
  const core = RitmoGym;
  let anchor = today(), applying = false, busy = false, retryTimer, connectionEpoch = 0;
  let account = null, accessBusy = false, mode = 'login';
  let syncQueued = false;
  let syncFailureCount = 0, automaticSyncAfter = 0;
  let deletingAccount = false, closingUid = null;
  let saved = read('gym_firebase_sync', null);
  const configuration = window.RitmoConfig?.firebase;
  const cloud = configuration ? window.createRitmoCloud(configuration) : null;
  let syncMessage = '', accessMessage = '';
  function status(text) {
    syncMessage = text;
    $('gym-sync-status').textContent = tr(text);
  }
  function accessStatus(text) {
    accessMessage = text;
    $('gym-access-status').textContent = tr(text);
  }
  const training = () => gym?.started && !gymFinished();
  const ready = () => Boolean(account?.emailVerified && account.uid !== closingUid
    && saved?.uid === account.uid && saved?.projectId === cloud?.projectId);

  function applyPeriod() {
    const mode = $('gym-period-mode').value;
    if (mode !== 'custom') {
      const range = core.periodRange(anchor, mode);
      $('gym-stats-from').value = range.from;
      $('gym-stats-to').value = range.to;
    }
    renderGymStats();
  }
  function renderPeriod() {
    const mode = $('gym-period-mode').value;
    $('gym-period-navigation').hidden = mode === 'custom';
    const from = $('gym-stats-from').value, to = $('gym-stats-to').value;
    const box = $('gym-period-summary');
    if (from && to && from > to) {
      box.textContent = tr('La fecha inicial no puede ser posterior a la final.');
      return;
    }
    const records = gymData.sets.filter(set => !statsExercise || set.exerciseId === statsExercise);
    const s = core.summarize(records, from || '0000-01-01', to || '9999-12-31');
    const number = new Intl.NumberFormat(language);
    const date = new Intl.DateTimeFormat(language, {day:'numeric', month:'short', year:'numeric'});
    if (from && to) $('gym-period-label').textContent = mode === 'month'
      ? new Intl.DateTimeFormat(language,{month:'long',year:'numeric'}).format(new Date(from+'T12:00:00'))
      : `${date.format(new Date(from+'T12:00:00'))} – ${date.format(new Date(to+'T12:00:00'))}`;
    box.innerHTML = `<div class="period-metrics">${[[s.sessions,'Sesiones'],[s.days,'Días'],[s.sets,'Series']]
      .map(([n,label]) => `<div><strong>${number.format(n)}</strong><small>${esc(tr(label))}</small></div>`).join('')}</div>` +
      `<p class="muted">${number.format(s.reps)} ${esc(tr('repeticiones'))} · ${number.format(s.seconds)} s · ${number.format(s.withWeight)} ${esc(tr('series con peso anotado'))}</p>`;
    if (mode === 'custom') return;
    const start = new Date(from+'T12:00:00'), end = new Date(to+'T12:00:00');
    const weekdays = Array.from({length:7},(_,i) => new Intl.DateTimeFormat(language,{weekday:'short'})
      .format(new Date(2026,0,5+i,12)));
    let days = weekdays.map(day => `<li class="weekday">${esc(day)}</li>`).join('');
    days += '<li class="blank" aria-hidden="true"></li>'.repeat((start.getDay()+6)%7);
    const counts = new Map();
    for (const set of records) counts.set(set.date,(counts.get(set.date)||0)+1);
    for (const day = new Date(start); day <= end; day.setDate(day.getDate()+1)) {
      const key = core.dateKey(day), count = counts.get(key)||0;
      days += `<li class="${count?'recorded':''}" aria-label="${esc(date.format(day)+': '+count+' '+tr('series'))}"><time datetime="${key}">${day.getDate()}</time><small>${count ? number.format(count)+' '+esc(tr('series')) : '—'}</small></li>`;
    }
    box.insertAdjacentHTML('beforeend',`<ol class="period-days" aria-label="${esc(tr('Registro del periodo'))}">${days}</ol>`);
  }
  window.ritmoProgress = {renderPeriod};
  $('gym-period-mode').onchange = applyPeriod;
  for (const [id,delta] of [['gym-period-prev',-1],['gym-period-next',1]]) $(id).onclick = () => {
    anchor = core.shiftPeriod(anchor,$('gym-period-mode').value,delta); applyPeriod();
  };
  $('gym-period-today').onclick = () => {
    anchor = today();
    if ($('gym-period-mode').value === 'custom') $('gym-period-mode').value = 'week';
    applyPeriod();
  };
  $('gym-stats-from').onchange = $('gym-stats-to').onchange = () => {
    $('gym-period-mode').value = 'custom'; renderGymStats();
  };

  function snapshot() {
    // Stable identities are persisted once, including series recorded by older versions.
    let migrated = false;
    gymData.sets.forEach((set,index) => {
      if (!set.id) {
        set.id = 'legacy:' + [set.sessionId,set.exerciseId,set.timestamp,index].join(':');
        migrated = true;
      }
    });
    if (migrated) localStorage.setItem('ritmo_gym_data',JSON.stringify(gymData));
    return {
      workouts:workouts.map(w => ({id:w.id,name:w.name,items:w.items.map(item => ({
        id:item.id,name:item.name,type:item.type === 'time' ? 'time' : 'reps',sets:item.sets,rest:item.rest,
        ...(item.type === 'time' ? {seconds:item.seconds} : {reps:item.reps})
      }))})),
      sets:gymData.sets.map(set => ({id:set.id,sessionId:set.sessionId,exerciseId:set.exerciseId,
        workoutId:set.workoutId ?? null,name:set.name,weight:set.weight ?? null,reps:set.reps ?? null,
        seconds:set.seconds ?? null,date:set.date,timestamp:set.timestamp})),
      sessions:(sessionHistory.gym || []).map(s => ({id:s.id,title:s.title,date:s.date}))
    };
  }
  function importSnapshot(value, preserveWorkout = false) {
    applying = true;
    try {
      // Save a complete local recovery copy before replacing any Gym data.
      localStorage.setItem('ritmo_gym_recovery',JSON.stringify(snapshot()));
      const data = {sessions:gymData.sessions, sets:value.sets};
      const history = {...sessionHistory,gym:value.sessions.map(s => ({...s,
        sets:value.sets.filter(set => set.sessionId === s.id)})).sort((a,b) => b.date-a.date)};
      const original = ['ritmo_workouts','ritmo_gym_data','ritmo_sessionHistory'].map(key => [key,localStorage.getItem(key)]);
      try {
        localStorage.setItem('ritmo_workouts',JSON.stringify(value.workouts));
        localStorage.setItem('ritmo_gym_data',JSON.stringify(data));
        localStorage.setItem('ritmo_sessionHistory',JSON.stringify(history));
      } catch (error) {
        for (const [key,text] of original) { if (text == null) localStorage.removeItem(key); else localStorage.setItem(key,text); }
        throw error;
      }
      workouts = value.workouts;
      rememberExercises(workouts.flatMap(workout => workout.items));
      Object.assign(gymData,data);
      sessionHistory.gym = history.gym;
      if (!workouts.some(w => w.id === workoutId)) workoutId = workouts[0]?.id || '';
      if (!preserveWorkout) resetGym(false);
      render();
    } finally { applying = false; }
  }
  function refreshConnection() {
    const signedIn = ready();
    $('gym-account-signed-out').hidden = Boolean(account);
    $('gym-account-signed-in').hidden = !account;
    $('gym-verification').hidden = !account || account.emailVerified;
    $('gym-services-title').textContent = tr(account ? 'Mi cuenta' : 'Sincronización de Gimnasio');
    $('gym-account-name').textContent = account ? (account.displayName?.trim() || tr('Sin nombre de usuario')) : '';
    $('gym-account-email').textContent = account?.email || '';
    renderLastSync();
    $('gym-sync-now').hidden = !signedIn;
    $('gym-account-open').textContent = tr(account ? 'Mi cuenta' : 'Sincronizar con correo');
    $('storage-status').textContent = tr(signedIn
      ? 'Gimnasio: sincronización activada. Despertar y Pomodoro: datos locales.'
      : 'Los datos se guardan en este dispositivo.');
  }

  function renderLastSync() {
    const time = ready() && typeof saved.lastSyncedAt === 'number' ? new Date(saved.lastSyncedAt) : null;
    const valid = time && Number.isFinite(time.getTime());
    $('gym-account-last-sync').textContent = valid ? time.toLocaleString(language) : tr('Aún sin sincronizar');
  }

  async function syncNow(prefer = null) {
    if (deletingAccount || !ready()) return;
    if (busy) {
      syncQueued = true;
      return;
    }
    busy = true;
    const epoch = connectionEpoch, uid = account.uid;
    status('Sincronizando Gimnasio…');
    try {
      for (let attempt = 0; attempt < 3; attempt++) {
        let remote = await cloud.read(uid);
        if (epoch !== connectionEpoch) return;
        const cleanedRemote = core.cleanSnapshot(remote.snapshot);
        if (cleanedRemote !== remote.snapshot) {
          // Remove retired entries even when an unrelated routine has a merge conflict.
          try { remote = await cloud.save(uid,remote.revision,cleanedRemote); }
          catch (error) { if (error.status === 409) continue; throw error; }
          if (epoch !== connectionEpoch) return;
        }
        const local = snapshot();
        const merged = core.mergeSnapshots(core.cleanSnapshot(saved.base),local,remote.snapshot,prefer);
        if (merged.conflicts.length && !prefer) {
          $('gym-sync-conflicts').hidden = false;
          status('Revisa los cambios en conflicto antes de continuar.');
          return;
        }
        let stored = remote;
        if (JSON.stringify(merged.snapshot) !== JSON.stringify(remote.snapshot)) {
          try { stored = await cloud.save(uid,remote.revision,merged.snapshot); }
          catch (error) { if (error.status === 409) continue; throw error; }
        }
        if (epoch !== connectionEpoch) return;
        const current = snapshot();
        const latest = core.mergeSnapshots(local,current,stored.snapshot);
        if (latest.conflicts.length) {
          $('gym-sync-conflicts').hidden = false;
          status('Se han editado rutinas mientras se sincronizaban. Revisa los cambios.');
          return;
        }
        if (JSON.stringify(current) !== JSON.stringify(latest.snapshot)) {
          // A resumed workout with historical sets is not necessarily being used.
          const preserveWorkout = (gym.engaged && training()) || gym.remaining > 0 || Boolean(activeGymTimer);
          if (preserveWorkout && core.affectsWorkout(current, latest.snapshot, workoutId, gym.sessionId)) {
            status('La sincronización se retomará al terminar la sesión de Gimnasio.');
            return;
          }
          importSnapshot(latest.snapshot, preserveWorkout);
        }
        const next = {...saved,base:stored.snapshot,lastSyncedAt:Date.now()};
        persistSyncState(next);
        saved = next;
        resetAutomaticSyncDelay();
        renderLastSync();
        $('gym-sync-conflicts').hidden = true;
        status('Gimnasio sincronizado.');
        return;
      }
      status('Hay cambios nuevos en otro dispositivo. Vuelve a sincronizar.');
    } catch (error) {
      if (epoch === connectionEpoch) {
        syncFailureCount = Math.min(syncFailureCount + 1, 6);
        automaticSyncAfter = Date.now() + Math.min(15000 * 2 ** (syncFailureCount - 1), 300000);
        status(messageFor(error,'No se pudo sincronizar. Tus registros siguen en este dispositivo.'));
        const temporaryError = ['unavailable','deadline-exceeded','resource-exhausted',
          'auth/network-request-failed','auth/too-many-requests'].includes(error.code);
        if (syncFailureCount < 5 && temporaryError) queueSync();
      }
    } finally {
      busy = false;
      if (syncQueued) {
        syncQueued = false;
        queueSync();
      }
    }
  }

  function persistSyncState(value) {
    localStorage.setItem('ritmo_gym_firebase_sync',JSON.stringify(value));
  }

  function resetAutomaticSyncDelay() {
    syncFailureCount = 0;
    automaticSyncAfter = 0;
  }

  function queueSync() {
    if (applying || deletingAccount || !ready() || navigator.onLine === false) return;
    clearTimeout(retryTimer);
    const delay = Math.max(1200,automaticSyncAfter - Date.now());
    retryTimer = setTimeout(() => {
      if (navigator.onLine !== false && !document.hidden) return syncNow();
    },delay);
  }

  function messageFor(error,fallback) {
    const messages = {
      'auth/invalid-email':'Introduce un correo electrónico válido.',
      'auth/invalid-credential':'Comprueba el correo y la contraseña.',
      'auth/user-not-found':'Comprueba el correo y la contraseña.',
      'auth/wrong-password':'Comprueba el correo y la contraseña.',
      'auth/email-already-in-use':'Ya existe una cuenta con ese correo. Entra o restablece tu contraseña.',
      'auth/weak-password':'Usa una contraseña de al menos ocho caracteres.',
      'auth/password-does-not-meet-requirements':'La contraseña no cumple los requisitos.',
      'auth/too-many-requests':'Has realizado demasiados intentos. Prueba más tarde.',
      'auth/network-request-failed':'Comprueba tu conexión e inténtalo otra vez.',
      'permission-denied':'La cuenta necesita un correo verificado y permiso para sincronizar.'
    };
    const known = [
      'Introduce un nombre de usuario.',
      'Vuelve a iniciar sesión con tu correo verificado.',
      'El historial supera el tamaño de sincronización de esta versión. Puedes exportar una copia de Gimnasio.'
    ];
    return messages[error.code] || (known.includes(error.message) ? error.message : fallback);
  }

  async function updateAccount(user) {
    connectionEpoch++;
    clearTimeout(retryTimer);
    if (account?.uid !== user?.uid) {
      resetAutomaticSyncDelay();
      status('');
      showDeleteAccount(false);
    }
    $('gym-sync-conflicts').hidden = true;
    account = user;
    if (user?.emailVerified) {
      const ownedElsewhere = saved && (saved.uid !== user.uid || saved.projectId !== cloud.projectId);
      const hasGymData = workouts.length || gymData.sets.length || sessionHistory.gym?.length;
      if (ownedElsewhere && hasGymData) {
        account = null;
        refreshConnection();
        await cloud.logout();
        accessStatus('Este dispositivo conserva registros de otra cuenta. Puedes usar tu cuenta desde otro navegador o dispositivo.');
        return;
      }
      if (!saved || ownedElsewhere) {
        const next = {uid:user.uid,projectId:cloud.projectId,base:null};
        persistSyncState(next);
        saved = next;
      }
    }
    refreshConnection();
    if (account && $('settings-dialog').open && !$('gym-delete-account-intent').hidden) {
      $('gym-delete-account-intent').hidden = true;
      showDeleteAccount(true);
    }
    queueSync();
  }

  function refreshSubmit() {
    $('gym-access-send').textContent = tr({login:'Iniciar sesión',register:'Crear cuenta',reset:'Enviar enlace de recuperación'}[mode]);
  }
  window.addEventListener('ritmo:language', () => {
    refreshConnection();
    refreshSubmit();
    status(syncMessage);
    accessStatus(accessMessage);
    renderPeriod();
  });

  function showMode(next) {
    mode = next;
    $('gym-alias-field').hidden = next !== 'register';
    $('gym-access-alias').required = next === 'register';
    $('gym-access-password').disabled = next === 'reset';
    $('gym-password-field').hidden = next === 'reset';
    $('gym-access-password').value = '';
    $('gym-access-password').autocomplete = next === 'register' ? 'new-password' : 'current-password';
    $('gym-access-password').minLength = next === 'register' ? 8 : 1;
    refreshSubmit();
    $('gym-mode-register').hidden = next === 'register';
    $('gym-mode-login').hidden = next === 'login';
    $('gym-mode-reset').hidden = next === 'reset';
    accessStatus('');
  }

  async function accountAction(action) {
    if (accessBusy) return;
    if (!cloud) {
      accessStatus('El registro todavía no está disponible. Puedes usar Ritmo en este dispositivo.');
      return;
    }
    accessBusy = true;
    const buttons = [...$('gym-services').querySelectorAll('[data-account-action]')];
    buttons.forEach(button => { button.disabled = true; });
    accessStatus('');
    try { await action(); }
    catch (error) { accessStatus(messageFor(error,'No se pudo completar la solicitud. Inténtalo más tarde.')); }
    finally {
      accessBusy = false;
      buttons.forEach(button => { button.disabled = false; });
    }
  }

  $('gym-mode-login').onclick = () => showMode('login');
  $('gym-mode-register').onclick = () => showMode('register');
  $('gym-mode-reset').onclick = () => showMode('reset');
  $('gym-access-form').onsubmit = event => {
    event.preventDefault();
    accountAction(async () => {
      const email = $('gym-access-email').value.trim();
      const password = $('gym-access-password').value;
      $('gym-access-password').value = '';
      if (mode === 'reset') {
        try { await cloud.resetPassword(email); }
        catch (error) { if (error.code !== 'auth/user-not-found') throw error; }
        showMode('login');
        accessStatus('Si existe una cuenta con ese correo, recibirás un enlace para recuperar el acceso.');
        return;
      }
      if (mode === 'register') {
        const alias = $('gym-access-alias').value.trim();
        if (!alias) throw new Error('Introduce un nombre de usuario.');
        await cloud.register({email,password,alias});
        await cloud.verifyEmail();
        accessStatus('Hemos enviado un enlace de verificación. Ábrelo y vuelve a Ritmo.');
        return;
      }
      const user = await cloud.login(email,password);
      if (!user.emailVerified) accessStatus('Confirma tu correo para sincronizar Gimnasio.');
    });
  };

  $('gym-verify-resend').onclick = () => accountAction(async () => {
    await cloud.verifyEmail();
    accessStatus('Hemos enviado otro enlace de verificación.');
  });
  $('gym-verify-refresh').onclick = () => accountAction(async () => {
    const user = await cloud.refreshUser();
    if (!user?.emailVerified) {
      accessStatus('Todavía no se ha verificado el correo. Abre el enlace y vuelve a intentarlo.');
      return;
    }
    await updateAccount(user);
  });
  $('gym-disconnect').onclick = () => accountAction(async () => {
    await cloud.logout();
    showMode('login');
    status('Sesión cerrada. Tus rutinas y sesiones siguen en este dispositivo.');
  });
  function showDeleteAccount(open) {
    $('gym-delete-account-form').hidden = !open;
    $('gym-delete-account').setAttribute('aria-expanded',String(open));
    if (open) $('gym-delete-password').focus();
    else $('gym-delete-password').value = '';
  }
  $('gym-delete-account').onclick = () => {
    accessStatus('');
    showDeleteAccount(true);
  };
  $('gym-delete-account-cancel').onclick = () => {
    showDeleteAccount(false);
    $('gym-delete-account').focus();
  };
  $('settings-dialog').addEventListener('close', () => {
    showDeleteAccount(false);
    $('gym-delete-account-intent').hidden = true;
  });
  $('gym-delete-account-form').onsubmit = event => {
    event.preventDefault();
    accountAction(async () => {
      if (!account) return;
      const {uid} = account;
      const password = $('gym-delete-password').value;
      $('gym-delete-password').value = '';
      deletingAccount = true;
      connectionEpoch++;
      clearTimeout(retryTimer);
      status('');
      try {
        await cloud.deleteAccount(uid,password);
        closingUid = uid;
      } catch (error) {
        if (error.cloudDataDeleted) closingUid = uid;
        accessStatus(error.cloudDataDeleted ? error.message
          : ['auth/invalid-credential','auth/wrong-password','auth/invalid-login-credentials'].includes(error.code)
            ? 'La contraseña no es correcta.'
            : error.code === 'auth/network-request-failed'
              ? 'Comprueba tu conexión e inténtalo otra vez.'
              : 'No se pudo completar la eliminación. Inténtalo de nuevo.');
        return;
      } finally {
        deletingAccount = false;
        refreshConnection();
        queueSync();
      }
      if (saved?.uid === uid && saved?.projectId === cloud.projectId) {
        // Keep the owner of the retained local records without keeping a sync snapshot.
        saved = {uid,projectId:cloud.projectId,base:null};
        persistSyncState(saved);
      }
      showDeleteAccount(false);
      showMode('login');
      accessStatus('Se han eliminado tu cuenta y tus datos de Gimnasio de Firebase.');
    });
  };
  $('gym-sync-now').onclick = () => syncNow();
  $('gym-conflict-local').onclick = () => syncNow('local');
  $('gym-conflict-remote').onclick = () => syncNow('remote');
  $('gym-export').onclick = () => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'}));
    link.download = 'ritmo-gimnasio-'+today()+'.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href),1000);
  };

  function openAccount() {
    write('email_welcome_seen',true);
    if ($('welcome-dialog').open) $('welcome-dialog').close();
    if (!$('settings-dialog').open) $('settings-dialog').showModal();
    $('gym-services').scrollIntoView({block:'start'});
    if (!account) $('gym-access-email').focus({preventScroll:true});
  }
  function openDeletionFromLink() {
    if (location.hash !== '#eliminar-cuenta') return false;
    history.replaceState(history.state,'',location.pathname+location.search);
    openAccount();
    if (account) showDeleteAccount(true);
    else $('gym-delete-account-intent').hidden = false;
    return true;
  }
  function useLocal() {
    write('email_welcome_seen',true);
    if ($('welcome-dialog').open) $('welcome-dialog').close();
    if ($('settings-dialog').open) $('settings-dialog').close();
  }
  $('gym-account-open').onclick = $('welcome-email').onclick = openAccount;
  $('welcome-local').onclick = $('gym-local-only').onclick = useLocal;
  $('welcome-dialog').addEventListener('cancel',() => write('email_welcome_seen',true));
  window.addEventListener('hashchange',openDeletionFromLink);
  window.addEventListener('ritmo:gym-change',queueSync);
  window.addEventListener('online',queueSync);
  document.addEventListener('visibilitychange',() => { if (!document.hidden) queueSync(); });
  setInterval(() => { if (!document.hidden) queueSync(); },120000);
  document.addEventListener('DOMContentLoaded',() => {
    for (const key of ['gym_firebase_sync','gym_sync','gym_legacy_connection']) {
      const entry = read(key,null);
      const clean = core.cleanSnapshot(entry?.base);
      if (clean === entry?.base) continue;
      entry.base = clean;
      if (key === 'gym_firebase_sync') saved = entry;
      write(key,entry);
    }
    const recovery = read('gym_recovery',null);
    const clean = core.cleanSnapshot(recovery);
    if (clean !== recovery) write('gym_recovery',clean);
    applyPeriod();
    showMode('login');
    refreshConnection();
    if (cloud) cloud.observe(user => updateAccount(user).catch(error => accessStatus(messageFor(error,'No se pudo cargar tu cuenta.'))));
    else accessStatus('El registro todavía no está disponible. Puedes usar Ritmo en este dispositivo.');
    if (!openDeletionFromLink() && !read('email_welcome_seen',false) && !training() && !pom.running && !morning.running)
      $('welcome-dialog').showModal();
  });

  let installPrompt;
  if (!window.ritmoAlerts?.available) $('web-install').hidden = false;
  window.addEventListener('beforeinstallprompt',event => {
    event.preventDefault(); installPrompt = event; $('web-install-button').hidden = false;
  });
  $('web-install-button').onclick = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt(); await installPrompt.userChoice;
    installPrompt = null; $('web-install-button').hidden = true;
  };
  window.addEventListener('appinstalled',() => { $('web-install').hidden = true; });
})();
