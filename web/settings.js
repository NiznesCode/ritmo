(() => {
  'use strict';

  const settingsDialog = $('settings-dialog');
  const alarmDialog = $('alarm-dialog');
  const settings = window.Capacitor?.Plugins?.RitmoSettings;
  const notifications = window.Capacitor?.Plugins?.LocalNotifications;

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    $('theme-select').value = theme;
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--ritmo-accent').trim();
    document.querySelector('meta[name="theme-color"]').content = accent;
  }

  const savedTheme = read('theme', 'menta');
  applyTheme(['menta', 'oceano', 'ciruela'].includes(savedTheme) ? savedTheme : 'menta');
  $('theme-select').onchange = event => {
    const theme = event.target.value;
    write('theme', theme);
    applyTheme(theme);
  };

  const languageSelect = $('language-select');
  const native = settings && window.ritmoAlerts?.available;
  const syncLanguage = () => native ? settings.setLanguage({ language }) : Promise.resolve();

  languageSelect.value = language;
  languageSelect.onchange = async () => {
    const reps = $('actual-reps')?.value;
    const weight = $('actual-weight')?.value;
    applyLanguage(languageSelect.value);
    try { localStorage.setItem('ritmo_language', language); } catch {}
    render();
    window.dispatchEvent(new Event('ritmo:language'));
    if (reps !== undefined && $('actual-reps')) $('actual-reps').value = reps;
    if (weight !== undefined && $('actual-weight')) $('actual-weight').value = weight;
    await syncLanguage().catch(error => console.warn(error));
    if (native) {
      refreshSounds();
      refreshNextAlarm();
    }
  };

  $('open-settings').onclick = () => settingsDialog.showModal();
  if (!native) return;

  syncLanguage().catch(error => console.warn(error));
  settings.getAppInfo().then(({ version }) => {
    if (!version) return;
    $('app-version').textContent = version;
    $('app-version-row').hidden = false;
  }).catch(error => console.warn(error));

  const linkStatus = $('studio-link-status');
  $('studio-link').onclick = async event => {
    event.preventDefault();
    linkStatus.hidden = true;
    try {
      await settings.openStudioWebsite();
    } catch {
      linkStatus.textContent = tr('No se pudo abrir la web.');
      linkStatus.hidden = false;
    }
  };

  const soundSection = $('sound-settings');
  const soundStatus = $('sound-status');
  const soundOptions = soundSection.querySelectorAll('[data-sound]');
  soundSection.hidden = false;
  $('clock-alarm').hidden = false;

  async function refreshSounds() {
    soundStatus.textContent = '';
    try {
      const sounds = await settings.getSounds();
      soundOptions.forEach(option => {
        option.querySelector('small').textContent = sounds[option.dataset.sound];
      });
    } catch {
      soundStatus.textContent = tr('No se pudieron cargar los tonos.');
    }
  }
  $('open-settings').addEventListener('click', refreshSounds);

  for (const option of soundOptions) {
    const mode = option.dataset.sound;
    const preview = option.querySelector('[data-preview]');
    const pick = option.querySelector('[data-pick]');
    preview.onclick = async () => {
      soundStatus.textContent = '';
      try {
        await settings.playSound({ mode, preview: true });
      } catch (error) {
        soundStatus.textContent = tr('No se pudo reproducir el tono.');
      }
    };
    pick.onclick = async () => {
      soundStatus.textContent = '';
      pick.disabled = true;
      try {
        const { name } = await settings.pickSound({ mode });
        option.querySelector('small').textContent = name;
      } catch (error) {
        soundStatus.textContent = tr('No se pudo abrir el selector de tonos.');
      } finally {
        pick.disabled = false;
      }
    };
  }

  settingsDialog.addEventListener('close', () => settings.stopSound().catch(() => {}));

  async function refreshNextAlarm() {
    const status = $('next-alarm');
    try {
      const { at } = await settings.getNextAlarm();
      status.textContent = at
        ? tr('Próxima alarma: {0}', new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: 'short' }).format(at))
        : tr('No hay ninguna alarma programada.');
    } catch {
      status.textContent = tr('No se pudo consultar la próxima alarma.');
    }
  }

  const alarmForm = $('alarm-form');
  const dayInputs = [...alarmForm.querySelectorAll('[name="alarm-day"]')];
  const alarmStatus = $('alarm-status');

  $('open-clock-alarm').onclick = () => {
    const saved = read('clockAlarm', null);
    $('alarm-time').value = saved?.time || '07:00';
    dayInputs.forEach(input => {
      input.checked = Array.isArray(saved?.days) && saved.days.includes(Number(input.value));
    });
    alarmStatus.textContent = '';
    alarmDialog.showModal();
  };
  $('alarm-close').onclick = () => alarmDialog.close();
  alarmForm.onsubmit = async event => {
    event.preventDefault();
    const time = $('alarm-time').value;
    const [hour, minute] = time.split(':').map(Number);
    const days = dayInputs.filter(input => input.checked).map(input => Number(input.value));
    const submit = $('alarm-submit');
    submit.disabled = true;
    alarmStatus.textContent = '';
    try {
      await settings.createAlarm({ hour, minute, days });
      write('clockAlarm', { time, days });
      alarmDialog.close();
    } catch (error) {
      alarmStatus.textContent = tr('No se pudo abrir la app Reloj.');
    } finally {
      submit.disabled = false;
    }
  };
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refreshNextAlarm();
  });
  window.addEventListener('focus', refreshNextAlarm);
  refreshNextAlarm();

  if (!notifications) return;
  const exactAlerts = $('exact-alerts');
  const allowExactAlerts = $('allow-exact-alerts');
  async function refreshExactAccess() {
    try {
      const { exact_alarm: access } = await notifications.checkExactNotificationSetting();
      exactAlerts.hidden = access !== 'denied';
    } catch {
      exactAlerts.hidden = true;
    }
  }
  $('open-settings').addEventListener('click', refreshExactAccess);
  allowExactAlerts.onclick = async () => {
    allowExactAlerts.disabled = true;
    try {
      await notifications.changeExactNotificationSetting();
      await refreshExactAccess();
    } catch {
      soundStatus.textContent = tr('No se pudieron abrir los ajustes de avisos exactos.');
    } finally {
      allowExactAlerts.disabled = false;
    }
  };

  const cancelPending = () => settings.cancelTimer();
  let queue = Promise.resolve();
  let generation = 0;

  function play(mode) {
    return settings.playSound({ mode }).catch(error => console.warn('No se pudo reproducir el aviso:', error));
  }

  Object.assign(window.ritmoAlerts, {
    cancel() {
      generation++;
      queue = queue.then(cancelPending).catch(error => console.warn('No se pudo cancelar el aviso:', error));
    },

    schedule(at, mode, plan, vibrate) {
      const request = ++generation;
      const scheduled = queue.then(async () => {
        await cancelPending();
        if (request !== generation) return null;
        let permission = await notifications.checkPermissions();
        if (permission.display === 'prompt' || permission.display === 'prompt-with-rationale') {
          permission = await notifications.requestPermissions();
        }
        if (permission.display !== 'granted' || request !== generation) return null;
        const { token } = await settings.scheduleTimer({ at, mode, plan, vibrate });
        return token;
      }).catch(error => {
        console.warn('No se pudo programar el aviso:', error);
        return null;
      });
      queue = scheduled;
      return { request, scheduled };
    },

    status(token) {
      return settings.timerStatus({ token });
    },

    play
  });
})();
