'use strict';

const translations = {
  "Política de privacidad":["Privacy policy","隐私政策","개인정보 처리방침"],
  "Ayuda para eliminar la cuenta":["Account deletion help","删除账号帮助","계정 삭제 도움말"],
  "Inicia sesión con la cuenta de Ritmo que quieres eliminar.":["Sign in to the Ritmo account you want to delete.","请登录你要删除的 Ritmo 账号。","삭제할 Ritmo 계정으로 로그인하세요."],
  "Eliminar cuenta":["Delete account","删除账号","계정 삭제"],
  "Eliminar cuenta definitivamente":["Permanently delete account","永久删除账号","계정 영구 삭제"],
  "Confirma tu contraseña":["Confirm your password","确认密码","비밀번호 확인"],
  "Se eliminarán tu cuenta y los datos de Gimnasio guardados en Firebase. Las copias locales seguirán en tus dispositivos. Esta acción es irreversible.":["Your account and Gym data stored in Firebase will be deleted. Local copies will remain on your devices. This cannot be undone.","你的账号以及保存在 Firebase 中的健身数据将被删除。本地副本会保留在你的设备上。此操作无法撤销。","계정과 Firebase에 저장된 운동 데이터가 삭제됩니다. 기기에 저장된 사본은 유지됩니다. 이 작업은 되돌릴 수 없습니다."],
  "La contraseña no es correcta.":["The password is incorrect.","密码不正确。","비밀번호가 올바르지 않습니다."],
  "No se pudo completar la eliminación. Inténtalo de nuevo.":["Could not finish deleting the account. Try again.","未能完成删除。请重试。","계정 삭제를 완료하지 못했습니다. 다시 시도하세요."],
  "Los datos de Gimnasio en Firebase se han eliminado. Vuelve a intentar eliminar la cuenta.":["Gym data in Firebase was deleted. Try deleting the account again.","Firebase 中的健身数据已删除。请重试删除账号。","Firebase의 운동 데이터가 삭제되었습니다. 계정 삭제를 다시 시도하세요."],
  "Se han eliminado tu cuenta y tus datos de Gimnasio de Firebase.":["Your account and Gym data were deleted from Firebase.","你的账号和健身数据已从 Firebase 中删除。","계정과 운동 데이터가 Firebase에서 삭제되었습니다."],
  "Vuelve a iniciar sesión con tu correo verificado.":["Sign in again with your verified email.","请用已验证的邮箱重新登录。","인증한 이메일로 다시 로그인하세요."],
  "El historial supera el tamaño de sincronización de esta versión. Puedes exportar una copia de Gimnasio.":["History is too large to sync in this version. You can export a copy of your Gym data.","历史记录超出此版本的同步大小限制。你可以导出健身数据副本。","기록이 이 버전의 동기화 용량을 초과했습니다. 운동 데이터 사본을 내보낼 수 있습니다."],
  "Contacto":["Contact","联系方式","문의"],
  "Guarda tus rutinas y sesiones de Gimnasio y recupéralas en tus dispositivos con el mismo correo. Despertar y Pomodoro se quedan en este dispositivo.":["Sync Gym workouts and sessions across devices with the same email. Wake Up and Pomodoro stay on this device.","用同一邮箱在不同设备上同步健身计划和记录。晨练和番茄钟仅保存在本机。","같은 이메일로 여러 기기에서 운동 계획과 기록을 동기화하세요. 아침 운동과 포모도로는 이 기기에만 저장됩니다."],
  "Al entrar con tu correo verificado, tus rutinas y sesiones locales de Gimnasio se añadirán a tu cuenta.":["Signing in with a verified email adds local Gym workouts and sessions to your account.","验证邮箱并登录后，本机的健身计划和记录将添加到账号。","인증한 이메일로 로그인하면 이 기기의 운동 계획과 기록이 계정에 추가됩니다."],
  "Confirma tu correo para sincronizar Gimnasio.":["Verify your email to sync Gym.","验证邮箱以同步健身数据。","운동을 동기화하려면 이메일을 인증하세요."],
  "Hay cambios distintos en ambos dispositivos. Se conservarán las series de ambos. Elige qué versión usar para las rutinas en conflicto.":["Both devices have changes. All sets will be kept. Choose which version of conflicting workouts to use.","两台设备都有更改。所有组数记录都将保留。请选择要使用的计划版本。","두 기기의 변경 사항이 다릅니다. 모든 세트 기록은 유지됩니다. 사용할 운동 계획을 선택하세요."],
  "Usar las de este dispositivo":["Use this device’s workouts","使用本机计划","이 기기의 계획 사용"],
  "Usar las del servidor":["Use server workouts","使用服务器计划","서버 계획 사용"],
  "Importar entrenamientos (JSON)":["Import workouts (JSON)","导入训练计划 (JSON)","운동 가져오기 (JSON)"],
  "Puedes instalar Ritmo desde el menú del navegador: «Instalar aplicación» o «Añadir a pantalla de inicio». Tras abrirla por primera vez, la web funciona sin conexión.":["Choose “Install app” or “Add to home screen” in your browser menu. After the first visit, Ritmo works offline.","在浏览器菜单中选择“安装应用”或“添加到主屏幕”。首次打开后即可离线使用。","브라우저 메뉴에서 ‘앱 설치’ 또는 ‘홈 화면에 추가’를 선택하세요. 처음 연 후에는 오프라인에서도 사용할 수 있습니다."],
  "Entra con tu correo para guardar y recuperar tus rutinas y sesiones de Gimnasio.":["Sign in with email to save and restore your Gym workouts and sessions.","使用邮箱登录，保存和恢复健身计划和记录。","이메일로 로그인해 운동 계획과 기록을 저장하고 복원하세요."],
  "También puedes usar Ritmo sin cuenta. Despertar y Pomodoro se guardan siempre en este dispositivo.":["You can use Ritmo without an account. Wake Up and Pomodoro always stay on this device.","无需账号也能使用 Ritmo。晨练和番茄钟始终保存在本机。","계정 없이도 Ritmo를 사용할 수 있습니다. 아침 운동과 포모도로는 항상 이 기기에 저장됩니다."],
  "La fecha inicial no puede ser posterior a la final.":["The start date must be on or before the end date.","开始日期不能晚于结束日期。","시작일은 종료일보다 늦을 수 없습니다."],
  "Gimnasio: sincronización activada. Despertar y Pomodoro: datos locales.":["Gym sync is on. Wake Up and Pomodoro are stored locally.","健身同步已开启。晨练和番茄钟保存在本机。","운동 동기화가 켜져 있습니다. 아침 운동과 포모도로는 이 기기에 저장됩니다."],
  "La sincronización se retomará al terminar la sesión de Gimnasio.":["Sync will resume when your workout ends.","训练结束后将恢复同步。","운동이 끝나면 동기화가 재개됩니다."],
  "Sincronizando Gimnasio…":["Syncing Gym…","正在同步健身数据…","운동 동기화 중…"],
  "Revisa los cambios en conflicto antes de continuar.":["Review conflicts to continue.","请先检查冲突。","계속하려면 충돌을 검토하세요."],
  "Se han editado rutinas mientras se sincronizaban. Revisa los cambios.":["Workouts changed during sync. Review the changes.","同步时计划有变动，请检查更改。","동기화 중 운동 계획이 변경되었습니다. 확인하세요."],
  "Gimnasio sincronizado.":["Gym synced.","健身已同步。","운동 동기화 완료."],
  "Última sincronización":["Last sync","上次同步","마지막 동기화"],
  "Aún sin sincronizar":["Not yet synced","尚未同步","아직 동기화하지 않음"],
  "Sin nombre de usuario":["No username set","未设置用户名","사용자 이름 미설정"],
  "Al abrir Despertar":["When opening Wake Up","打开晨间唤醒时","아침 운동을 열 때"],
  "Hay cambios nuevos en otro dispositivo. Vuelve a sincronizar.":["Another device has changes. Sync again.","其他设备有更改，请重新同步。","다른 기기에 변경 사항이 있습니다. 다시 동기화하세요."],
  "No se pudo sincronizar. Tus registros siguen en este dispositivo.":["Sync failed. Your records are still on this device.","同步失败。记录仍保存在本机。","동기화 실패. 기록은 이 기기에 남아 있습니다."],
  "Introduce un correo electrónico válido.":["Enter a valid email address.","请输入有效的邮箱地址。","올바른 이메일 주소를 입력하세요."],
  "Comprueba el correo y la contraseña.":["Check your email and password.","请检查邮箱和密码。","이메일과 비밀번호를 확인하세요."],
  "Ya existe una cuenta con ese correo. Entra o restablece tu contraseña.":["Email already registered. Sign in or reset your password.","邮箱已注册。请登录或重置密码。","이미 등록된 이메일입니다. 로그인하거나 비밀번호를 재설정하세요."],
  "Usa una contraseña de al menos ocho caracteres.":["Use at least eight characters.","密码至少需要八个字符。","비밀번호는 8자 이상이어야 합니다."],
  "La contraseña no cumple los requisitos.":["Password requirements not met.","密码不符合要求。","비밀번호 조건을 충족하지 않습니다."],
  "Has realizado demasiados intentos. Prueba más tarde.":["Too many attempts. Try again later.","尝试次数过多，请稍后再试。","시도 횟수를 초과했습니다. 잠시 후 다시 시도하세요."],
  "Comprueba tu conexión e inténtalo otra vez.":["Check your connection and try again.","请检查网络连接后重试。","인터넷 연결을 확인하고 다시 시도하세요."],
  "La cuenta necesita un correo verificado y permiso para sincronizar.":["Sync requires a verified email and access permission.","同步需要已验证的邮箱和访问权限。","동기화하려면 이메일 인증과 접근 권한이 필요합니다."],
  "Introduce un nombre de usuario.":["Enter a username.","请输入用户名。","사용자 이름을 입력하세요."],
  "Este dispositivo conserva registros de otra cuenta. Puedes usar tu cuenta desde otro navegador o dispositivo.":["This device has records from another account. Use another browser or device to sign in.","本机有其他账号的记录。请在其他浏览器或设备上登录。","이 기기에 다른 계정의 기록이 있습니다. 다른 브라우저나 기기에서 로그인하세요."],
  "El registro todavía no está disponible. Puedes usar Ritmo en este dispositivo.":["Registration is unavailable. You can still use Ritmo on this device.","暂时无法注册。仍可在本机使用 Ritmo。","지금은 가입할 수 없습니다. 이 기기에서 Ritmo를 계속 사용할 수 있습니다."],
  "No se pudo completar la solicitud. Inténtalo más tarde.":["Request failed. Try again later.","请求失败，请稍后重试。","요청에 실패했습니다. 잠시 후 다시 시도하세요."],
  "Si existe una cuenta con ese correo, recibirás un enlace para recuperar el acceso.":["If the account exists, you’ll receive a recovery link.","如果账号存在，你将收到恢复链接。","계정이 있으면 복구 링크가 전송됩니다."],
  "Hemos enviado un enlace de verificación. Ábrelo y vuelve a Ritmo.":["Open the verification link we sent, then return to Ritmo.","请打开验证链接，然后返回 Ritmo。","보내 드린 인증 링크를 열고 Ritmo로 돌아오세요."],
  "Hemos enviado otro enlace de verificación.":["We sent a new verification link.","已重新发送验证链接。","인증 링크를 다시 보냈습니다."],
  "Todavía no se ha verificado el correo. Abre el enlace y vuelve a intentarlo.":["Email not verified yet. Open the link and try again.","邮箱尚未验证。请打开链接后重试。","이메일이 아직 인증되지 않았습니다. 링크를 열고 다시 시도하세요."],
  "Sesión cerrada. Tus rutinas y sesiones siguen en este dispositivo.":["Signed out. Workouts and sessions remain on this device.","已退出。计划和记录仍保存在本机。","로그아웃했습니다. 운동 계획과 기록은 이 기기에 남아 있습니다."],
  "No se pudo cargar tu cuenta.":["Could not load your account.","无法加载账号。","계정을 불러올 수 없습니다."],
  "¿Eliminar la rutina «{0}»?":["Delete “{0}”?","删除“{0}”吗？","‘{0}’ 루틴을 삭제할까요?"],
  "¿Eliminar «{0}»? Las series registradas seguirán en Estadísticas.":["Delete “{0}”? Logged sets will remain in Statistics.","删除“{0}”吗？已记录的组将保留在统计中。","‘{0}’을 삭제할까요? 세트 기록은 통계에 남습니다."],
  "Estos entrenamientos ya existen.":["These workouts already exist.","这些计划已存在。","이미 있는 운동 계획입니다."],
  "Entrenamientos nuevos: {0}. ¿Añadirlos sin modificar los existentes?":["New workouts: {0}. Add them and leave existing ones unchanged?","新增计划：{0}。保留现有计划并添加吗？","새 운동 계획 {0}개를 기존 계획 변경 없이 추가할까요?"],
  "El archivo supera los 2 MB.":["The file exceeds 2 MB.","文件超过 2 MB。","파일이 2MB를 초과합니다."],
  "El máximo es de 500 entrenamientos.":["You can store up to 500 workouts.","最多保存 500 个计划。","운동 계획은 최대 500개까지 저장할 수 있습니다."],
  "Selecciona un archivo JSON de entrenamientos válido de Ritmo.":["Choose a valid Ritmo workout JSON file.","请选择有效的 Ritmo 训练计划 JSON 文件。","올바른 Ritmo 운동 JSON 파일을 선택하세요."],
  "Ejercicios guardados":["Saved exercises","已保存的动作","저장한 운동"],
  "Añadir ejercicio guardado…":["Add saved exercise…","添加已保存的动作…","저장한 운동 추가…"],
  "Serie":["Set","组","세트"],
  "Resultado":["Result","完成情况","결과"],
  "Introduce un nombre de ejercicio válido.":["Enter a valid exercise name.","请输入有效的训练动作名称。","유효한 운동 이름을 입력하세요."],
  "Iniciar sesión":["Sign in","登录","로그인"],
  "Crear cuenta":["Create account","创建账户","계정 만들기"],
  "Nombre de usuario":["Username","用户名","사용자 이름"],
  "Contraseña":["Password","密码","비밀번호"],
  "He olvidado mi contraseña":["Forgot my password","忘记密码","비밀번호 찾기"],
  "Enviar enlace de recuperación":["Send recovery link","发送恢复链接","복구 링크 보내기"],
  "Ya he verificado mi correo":["I verified my email","我已验证邮箱","이메일을 확인했어요"],
  "Reenviar enlace":["Resend link","重新发送链接","링크 다시 보내기"],
  "Sincronizar con correo":["Sync with email","通过邮箱同步","이메일로 동기화"],
  "Mi cuenta":["My account","我的账户","내 계정"],
  "Tu Gimnasio, en tus dispositivos":["Your Gym, on your devices","在各台设备上使用健身记录","모든 기기에서 내 운동 기록"],
  "Continuar con correo":["Continue with email","使用邮箱继续","이메일로 계속"],
  "Usar solo en este dispositivo":["Use only on this device","仅在此设备上使用","이 기기에서만 사용"],
  "Seguir solo en este dispositivo":["Continue only on this device","继续仅在此设备上使用","이 기기에서만 계속"],
  "Tu correo electrónico":["Your email address","你的电子邮箱","이메일 주소"],
  "Código de acceso":["Sign-in code","登录验证码","로그인 코드"],
  "Confirmar y sincronizar":["Confirm and sync","确认并同步","확인 및 동기화"],
  "Volver a enviar código":["Resend code","重新发送验证码","코드 다시 보내기"],
  "Usar otro correo":["Use another email","使用其他邮箱","다른 이메일 사용"],
  "Cerrar sesión":["Sign out","退出登录","로그아웃"],
  "Enviando código…":["Sending code…","正在发送验证码…","코드 보내는 중…"],
  "Comprobando…":["Checking…","正在验证…","확인 중…"],
  "Vista":["View","视图","보기"],
  "Semanal":["Weekly","每周","주간"],
  "Mensual":["Monthly","每月","월간"],
  "Fechas personalizadas":["Custom dates","自定义日期","사용자 지정 날짜"],
  "Periodo anterior":["Previous period","上一时段","이전 기간"],
  "Periodo siguiente":["Next period","下一时段","다음 기간"],
  "Ir al periodo actual":["Go to current period","转到当前时段","현재 기간으로 이동"],
  "Sesiones":["Sessions","训练次数","세션"],
  "Días":["Days","天数","일수"],
  "repeticiones":["repetitions","次重复","반복"],
  "series":["sets","组","세트"],
  "series con peso anotado":["sets with weight recorded","记录了重量的组","중량을 기록한 세트"],
  "Registro del periodo":["Period log","时段记录","기간 기록"],
  "Sincronización de Gimnasio":["Gym synchronization","健身同步","운동 동기화"],
  "Dirección del servicio":["Service address","服务地址","서비스 주소"],
  "Clave de conexión":["Connection key","连接密钥","연결 키"],
  "Crear conexión":["Create connection","创建连接","연결 만들기"],
  "Conectar":["Connect","连接","연결"],
  "Copiar clave":["Copy key","复制密钥","키 복사"],
  "Desconectar":["Disconnect","断开连接","연결 해제"],
  "Sincronizar ahora":["Sync now","立即同步","지금 동기화"],
  "Exportar copia de Gimnasio":["Export Gym backup","导出健身备份","운동 백업 내보내기"],
  "Correo semanal":["Weekly email","每周邮件","주간 이메일"],
  "Correo electrónico":["Email address","电子邮箱","이메일 주소"],
  "Enviar código de confirmación":["Send confirmation code","发送确认码","확인 코드 보내기"],
  "Dar de baja el correo":["Unsubscribe from email","取消邮件订阅","이메일 수신 해지"],
  "Código recibido":["Received code","收到的验证码","받은 코드"],
  "Confirmar correo semanal":["Confirm weekly email","确认每周邮件","주간 이메일 확인"],
  "Instalar Ritmo":["Install Ritmo","安装 Ritmo","Ritmo 설치"],
  "Bajar":["Move down","下移","아래로"],
  "Subir":["Move up","上移","위로"],
  "Pausa posterior (s)":["Pause after step (s)","步骤后暂停（秒）","단계 후 휴식(초)"],
  "Última sesión":["Latest session","最近训练","최근 세션"],
  "Sesión anterior":["Previous session","上次训练","이전 세션"],
  "Iniciar entrenamiento":["Start workout","开始训练","세션 시작"],
  "Iniciar": ["Start","开始","시작"],
  "Cronómetro": ["Stopwatch","正计时","스톱워치"],
  "Cuenta atrás": ["Countdown","倒计时","카운트다운"],
  "Modo del temporizador": ["Timer mode","计时模式","타이머 모드"],
  "Tiempo de la serie": ["Set time","本组时间","세트 시간"],
  "Peso máx. (kg)": ["Max weight (kg)","最大重量（公斤）","최대 중량(kg)"],
  "Fecha": ["Date","日期","날짜"],
  "Editar {0}": ["Edit {0}","编辑{0}","{0} 편집"],
  "Elegir {0}": ["Select {0}","选择{0}","{0} 선택"],
  "Volver a Gimnasio": ["Back to Gym","返回健身","운동 화면으로 돌아가기"],
  "Acciones del entrenamiento": ["Workout actions","训练操作","운동 메뉴"],
  "Estadísticas": ["Statistics","统计","통계"],
  "Todos": ["All","全部","전체"],
  "Desde": ["From","起始日期","시작일"],
  "Hasta": ["To","结束日期","종료일"],
  "Nueva sesión": ["New session","新训练","새 세션"],
  "Saltar": ["Skip","跳过","건너뛰기"],
  "Tipo": ["Type","类型","유형"],
  "Tiempo": ["Time","计时","시간"],
  "Duración (s)": ["Duration (s)","时长（秒）","시간(초)"],
  "Duración real (s)": ["Actual duration (s)","实际时长（秒）","실제 시간(초)"],
  "Editar ejercicio": ["Edit exercise","编辑动作","운동 편집"],
  "Elegir": ["Select","选择","선택"],
  "Seleccionado": ["Selected","已选","선택됨"],
  "Quitar {0}": ["Remove {0}","移除 {0}","{0} 삭제"],
  "Subir {0}": ["Move {0} up","上移 {0}","{0} 위로 이동"],
  "Bajar {0}": ["Move {0} down","下移 {0}","{0} 아래로 이동"],
  "Máximo {0} kg": ["Max {0} kg","最大 {0} 公斤","최대 {0} kg"],
  "No hay series en estas fechas.": ["No sets in this date range.","此日期范围内没有训练组。","이 기간에 기록된 세트가 없습니다."],
  "Añade un ejercicio al entrenamiento.": ["Add an exercise to the workout.","为训练添加动作。","운동을 추가하세요."],
  "{0}/{1} series · {2} · {3} s de descanso": ["{0}/{1} sets · {2} · {3} s rest","{0}/{1} 组 · {2} · 休息 {3} 秒","{0}/{1}세트 · {2} · 휴식 {3}초"],
  "{0} series": ["{0} sets","{0} 组","{0}세트"],
  "{0} repeticiones": ["{0} reps","{0} 次","{0}회"],
  "{0} de duración": ["{0} duration","用时 {0}","운동 시간 {0}"],
  "¿Quitar «{0}» del entrenamiento? Las series registradas seguirán en Estadísticas.": ["Remove “{0}” from the workout? Logged sets will stay in Statistics.","从训练中移除“{0}”？已记录的组数会保留在统计中。","‘{0}’ 운동을 삭제할까요? 기록된 세트는 통계에 남습니다."],
  "¿Quitar este ejercicio? Las series registradas seguirán en Estadísticas.": ["Remove this exercise? Logged sets will stay in Statistics.","移除此动作？已记录的组数会保留在统计中。","이 운동을 삭제할까요? 기록된 세트는 통계에 남습니다."],
  "¿Empezar una sesión nueva? Las series registradas seguirán en Estadísticas.": ["Start a new session? Logged sets will stay in Statistics.","开始新训练？已记录的组数会保留在统计中。","새 세션을 시작할까요? 기록된 세트는 통계에 남습니다."],
  "Introduce un nombre para cada campo.": ["Enter a name in each field.","请为每个字段输入名称。","각 필드에 이름을 입력하세요."],
  "No se pudo guardar la serie. Libera espacio y vuelve a intentarlo.": ["Could not save the set. Free up space and try again.","无法保存此组训练。请释放空间后重试。","세트를 저장할 수 없습니다. 공간을 확보하고 다시 시도하세요."],
  "Tu tiempo, a tu manera": [
    "Your time, your way",
    "你的时间，由你掌握",
    "내 시간, 내 방식대로"
  ],
  "Ajustes": [
    "Settings",
    "设置",
    "설정"
  ],
  "Secciones": [
    "Sections",
    "栏目",
    "메뉴"
  ],
  "Despertar": [
    "Wake Up",
    "晨间唤醒",
    "아침 깨우기"
  ],
  "Gimnasio": [
    "Gym",
    "健身",
    "운동"
  ],
  "Concentración": [
    "Focus",
    "专注",
    "집중"
  ],
  "Alterna trabajo y descansos a tu ritmo.": [
    "Alternate focus and breaks at your own pace.",
    "按自己的节奏交替专注与休息。",
    "나만의 속도로 집중과 휴식을 번갈아 하세요."
  ],
  "Trabajo (min)": [
    "Focus (min)",
    "专注（分钟）",
    "집중(분)"
  ],
  "Descanso (min)": [
    "Break (min)",
    "休息（分钟）",
    "휴식(분)"
  ],
  "Ciclos": [
    "Cycles",
    "轮数",
    "반복 횟수"
  ],
  "Repetir última sesión": [
    "Repeat last session",
    "重做上次训练",
    "지난 세션 다시 하기"
  ],
  "Historial": [
    "History",
    "记录",
    "기록"
  ],
  "Reiniciar sesión": [
    "Reset session",
    "重置本次",
    "세션 초기화"
  ],
  "Los cambios de duración se aplican al reiniciar la sesión.": [
    "Time changes apply when you reset the session.",
    "时长更改将在重置后生效。",
    "시간 변경은 세션을 초기화하면 적용됩니다."
  ],
  "Movilidad y estiramientos guiados.": [
    "Guided mobility and stretching.",
    "引导式关节活动与拉伸。",
    "안내에 따라 몸을 풀고 스트레칭하세요."
  ],
  "Tipo de rutina": [
    "Routine type",
    "训练类型",
    "루틴 유형"
  ],
  "Preparadas": [
    "Preset routines",
    "预设训练",
    "기본 루틴"
  ],
  "Mis rutinas": [
    "My routines",
    "我的训练",
    "내 루틴"
  ],
  "Modalidad": [
    "Type",
    "类型",
    "방식"
  ],
  "Movilidad dinámica": [
    "Dynamic mobility",
    "动态关节活动",
    "동적 가동성 운동"
  ],
  "Estiramientos suaves": [
    "Gentle stretching",
    "轻柔拉伸",
    "가벼운 스트레칭"
  ],
  "Duración": [
    "Duration",
    "时长",
    "시간"
  ],
  "5 minutos": [
    "5 minutes",
    "5 分钟",
    "5분"
  ],
  "10 minutos": [
    "10 minutes",
    "10 分钟",
    "10분"
  ],
  "Rutina": [
    "Routine",
    "训练",
    "루틴"
  ],
  "Crear rutina": [
    "Create routine",
    "创建训练",
    "루틴 만들기"
  ],
  "Editar": [
    "Edit",
    "编辑",
    "편집"
  ],
  "Eliminar": [
    "Delete",
    "删除",
    "삭제"
  ],
  "Alarma del móvil": [
    "Phone alarm",
    "手机闹钟",
    "휴대전화 알람"
  ],
  "Crear alarma en Reloj": [
    "Set alarm in Clock",
    "在时钟中设置闹钟",
    "시계 앱에서 알람 설정"
  ],
  "Ejercicios de hoy": [
    "Today's exercises",
    "今日动作",
    "오늘의 운동"
  ],
  "Cambiar sesión": [
    "Change routine",
    "更换训练",
    "루틴 바꾸기"
  ],
  "Haz los movimientos sin forzar. Detén la sesión si aparece dolor. Las rutinas preparadas requieren revisión profesional antes de distribuirse como guía de ejercicio.": [
    "Move gently and stop if you feel pain. The preset routines require professional review before distribution as exercise guidance.",
    "请轻柔活动，不要勉强。如有疼痛请停止。预设训练在作为运动指南发布前需经专业人员审核。",
    "무리하지 말고 통증이 느껴지면 중단하세요. 기본 루틴을 운동 지침으로 배포하기 전에는 전문가의 검토가 필요합니다."
  ],
  "Marca cada serie y controla el descanso.": [
    "Log each set and time your rest.",
    "记录每组动作并计时休息。",
    "세트를 기록하고 휴식 시간을 확인하세요."
  ],
  "Entrenamiento": [
    "Workout",
    "健身计划",
    "운동 계획"
  ],
  "Crear entrenamiento": [
    "Create workout",
    "创建健身计划",
    "운동 계획 만들기"
  ],
  "Series": [
    "Sets",
    "组数",
    "세트"
  ],
  "Indica las repeticiones realizadas al completar cada serie. La app no las detecta automáticamente.": [
    "Enter your reps after each set. The app does not count them automatically.",
    "每组完成后请输入实际次数。应用不会自动计数。",
    "세트를 마칠 때 실제 반복 횟수를 입력하세요. 앱은 횟수를 자동으로 계산하지 않습니다."
  ],
  "Los datos se guardan en este dispositivo.": [
    "Data is stored on this device.",
    "数据保存在此设备上。",
    "데이터는 이 기기에 저장됩니다."
  ],
  "Nueva rutina": [
    "New routine",
    "新建训练",
    "새 루틴"
  ],
  "Cerrar": [
    "Close",
    "关闭",
    "닫기"
  ],
  "Nombre": [
    "Name",
    "名称",
    "이름"
  ],
  "Añadir ejercicio": [
    "Add exercise",
    "添加动作",
    "운동 추가"
  ],
  "Cancelar": [
    "Cancel",
    "取消",
    "취소"
  ],
  "Guardar": [
    "Save",
    "保存",
    "저장"
  ],
  "Cerrar historial": [
    "Close history",
    "关闭记录",
    "기록 닫기"
  ],
  "Las sesiones completadas aparecerán aquí.": [
    "Completed sessions will appear here.",
    "已完成的训练会显示在这里。",
    "완료한 세션이 여기에 표시됩니다."
  ],
  "Cerrar ajustes": [
    "Close settings",
    "关闭设置",
    "설정 닫기"
  ],
  "Sonidos": [
    "Sounds",
    "提示音",
    "소리"
  ],
  "Escuchar": [
    "Preview",
    "试听",
    "미리 듣기"
  ],
  "Cambiar": [
    "Change",
    "更改",
    "변경"
  ],
  "Escuchar el tono de Pomodoro": [
    "Preview the Pomodoro tone",
    "试听番茄钟提示音",
    "포모도로 소리 미리 듣기"
  ],
  "Escuchar el tono de Despertar": [
    "Preview the Wake Up tone",
    "试听晨间唤醒提示音",
    "아침 깨우기 소리 미리 듣기"
  ],
  "Escuchar el tono de Gimnasio": [
    "Preview the Gym tone",
    "试听健身提示音",
    "운동 소리 미리 듣기"
  ],
  "Cambiar el tono de Pomodoro": [
    "Change the Pomodoro tone",
    "更改番茄钟提示音",
    "포모도로 소리 변경"
  ],
  "Cambiar el tono de Despertar": [
    "Change the Wake Up tone",
    "更改晨间唤醒提示音",
    "아침 깨우기 소리 변경"
  ],
  "Cambiar el tono de Gimnasio": [
    "Change the Gym tone",
    "更改健身提示音",
    "운동 소리 변경"
  ],
  "Android puede retrasar los avisos con la pantalla bloqueada. Permite los avisos exactos para que suenen a tiempo.": [
    "Android can delay alerts while the screen is locked. Allow exact alarms for timely alerts.",
    "屏幕锁定时，Android 可能会延迟提醒。允许精确闹钟以便及时提醒。",
    "화면이 잠겨 있으면 Android에서 알림이 지연될 수 있습니다. 제시간에 알림을 받으려면 정확한 알람을 허용하세요."
  ],
  "Permitir avisos exactos": [
    "Allow exact alarms",
    "允许精确闹钟",
    "정확한 알람 허용"
  ],
  "Temporizadores": [
    "Timers",
    "计时器",
    "타이머"
  ],
  "Encadenar concentración y descansos": [
    "Automatically start focus and breaks",
    "自动开始专注和休息",
    "집중과 휴식 자동 시작"
  ],
  "Avanzar automáticamente en Despertar": [
    "Advance automatically in Wake Up",
    "自动切换晨间动作",
    "아침 깨우기 자동 진행"
  ],
  "Destacar los últimos tres segundos": [
    "Highlight the final three seconds",
    "突出显示最后三秒",
    "마지막 3초 강조"
  ],
  "Vibrar al terminar un intervalo": [
    "Vibrate when an interval ends",
    "每个计时段结束时振动",
    "구간이 끝나면 진동"
  ],
  "Apariencia": [
    "Appearance",
    "外观",
    "화면 설정"
  ],
  "Paleta": [
    "Color palette",
    "配色",
    "색상"
  ],
  "Menta": [
    "Mint",
    "薄荷绿",
    "민트"
  ],
  "Océano": [
    "Ocean",
    "海洋蓝",
    "오션"
  ],
  "Ciruela": [
    "Plum",
    "梅紫色",
    "플럼"
  ],
  "Vista previa de la paleta": [
    "Palette preview",
    "配色预览",
    "색상 미리 보기"
  ],
  "Cerrar alarma": [
    "Close alarm",
    "关闭闹钟",
    "알람 닫기"
  ],
  "Hora": [
    "Time",
    "时间",
    "시간"
  ],
  "Repetir": [
    "Repeat",
    "重复",
    "반복"
  ],
  "Lun": [
    "Mon",
    "周一",
    "월"
  ],
  "Mar": [
    "Tue",
    "周二",
    "화"
  ],
  "Mié": [
    "Wed",
    "周三",
    "수"
  ],
  "Jue": [
    "Thu",
    "周四",
    "목"
  ],
  "Vie": [
    "Fri",
    "周五",
    "금"
  ],
  "Sáb": [
    "Sat",
    "周六",
    "토"
  ],
  "Dom": [
    "Sun",
    "周日",
    "일"
  ],
  "Si no eliges días, la alarma sonará una vez.": [
    "If you select no days, the alarm rings once.",
    "不选择日期时，闹钟只响一次。",
    "요일을 선택하지 않으면 알람이 한 번만 울립니다."
  ],
  "Puedes cambiar la alarma y su tono en la app Reloj.": [
    "Change the alarm and its tone in the Clock app.",
    "可在时钟应用中修改闹钟及铃声。",
    "시계 앱에서 알람과 알람음을 변경할 수 있습니다."
  ],
  "Continuar en Reloj": [
    "Continue in Clock",
    "前往时钟",
    "시계 앱에서 계속"
  ],
  "Idioma": [
    "Language",
    "语言",
    "언어"
  ],
  "Acerca de Ritmo": [
    "About Ritmo",
    "关于 Ritmo",
    "Ritmo 정보"
  ],
  "Versión": [
    "Version",
    "版本",
    "버전"
  ],
  "Hecho por Friends in Motion.": [
    "Made by Friends in Motion.",
    "由 Friends in Motion 制作。",
    "Friends in Motion에서 만들었습니다."
  ],
  "Visitar Friends in Motion": [
    "Visit Friends in Motion",
    "访问 Friends in Motion",
    "Friends in Motion 방문"
  ],
  "No se pudo abrir la web.": [
    "Could not open the website.",
    "无法打开网站。",
    "웹사이트를 열 수 없습니다."
  ],
  "Historial de {0}": [
    "{0} history",
    "{0}记录",
    "{0} 기록"
  ],
  "¿Reiniciar este modo y repetir la última sesión?": [
    "Reset this mode and repeat the last session?",
    "重置此模式并重新开始上次训练？",
    "이 모드를 초기화하고 지난 세션을 다시 시작할까요?"
  ],
  "Siguiente: {0}": [
    "Next: {0}",
    "下一项：{0}",
    "다음: {0}"
  ],
  "Pausar": [
    "Pause",
    "暂停",
    "일시정지"
  ],
  "Iniciar / reanudar": [
    "Start / resume",
    "开始／继续",
    "시작 / 계속"
  ],
  "Reiniciar": [
    "Reset",
    "重置",
    "초기화"
  ],
  "Ciclo {0} de {1}": [
    "Cycle {0} of {1}",
    "第 {0} 轮，共 {1} 轮",
    "{1}회 중 {0}회"
  ],
  "Sesión terminada": [
    "Session complete",
    "本次已完成",
    "세션 완료"
  ],
  "Descanso": [
    "Break",
    "休息",
    "휴식"
  ],
  "Has completado todos los ciclos": [
    "All cycles complete",
    "已完成所有轮次",
    "모든 반복을 완료했습니다"
  ],
  "Momento de concentrarse": [
    "Time to focus",
    "开始专注",
    "집중할 시간"
  ],
  "Tómate un descanso": [
    "Take a break",
    "休息一下",
    "잠시 쉬어 가세요"
  ],
  "Rutina personal": [
    "Custom routine",
    "自定义训练",
    "나만의 루틴"
  ],
  "Rutina preparada": [
    "Preset routine",
    "预设训练",
    "기본 루틴"
  ],
  "Racha: {0} días": [
    "Streak: {0} days",
    "连续 {0} 天",
    "연속 {0}일"
  ],
  "{0} ejercicios": [
    "{0} exercises",
    "{0} 个动作",
    "운동 {0}개"
  ],
  "{0} ejercicios · {1} en total, con transiciones": [
    "{0} exercises · {1} including transitions",
    "{0} 个动作 · 共 {1}（含切换）",
    "운동 {0}개 · 전환 포함 총 {1}"
  ],
  "Mi rutina": [
    "My routine",
    "我的训练",
    "내 루틴"
  ],
  "cambia de lado a mitad del tiempo": [
    "switch sides halfway through",
    "时间过半时换边",
    "시간이 절반 지나면 방향 바꾸기"
  ],
  "Rutina terminada": [
    "Routine complete",
    "训练已完成",
    "루틴 완료"
  ],
  "Cambio de ejercicio": [
    "Switch exercise",
    "切换动作",
    "운동 전환"
  ],
  "Sin ejercicios": [
    "No exercises",
    "暂无动作",
    "운동 없음"
  ],
  "Completada": [
    "Complete",
    "已完成",
    "완료"
  ],
  "Después: {0}": [
    "Up next: {0}",
    "接下来：{0}",
    "다음 운동: {0}"
  ],
  "Ahora, el otro lado": [
    "Switch sides now",
    "现在换边",
    "이제 반대쪽으로 바꾸세요"
  ],
  "{0} de {1}": [
    "{0} of {1}",
    "{0}／{1}",
    "{1}개 중 {0}개"
  ],
  "Crea tu primera rutina": [
    "Create your first routine",
    "创建第一个训练",
    "첫 루틴 만들기"
  ],
  "Crea tu primer entrenamiento": [
    "Create your first workout",
    "创建第一个健身计划",
    "첫 운동 계획 만들기"
  ],
  "{0} de {1} series completadas": [
    "{0} of {1} sets complete",
    "已完成 {0}／{1} 组",
    "{1}세트 중 {0}세트 완료"
  ],
  "Crea un entrenamiento para empezar.": [
    "Create a workout to get started.",
    "请先创建健身计划。",
    "시작하려면 운동 계획을 만드세요."
  ],
  "{0} series · {1} repeticiones previstas · {2}s de descanso": [
    "{0} sets · {1} target reps · {2}s rest",
    "{0} 组 · 目标 {1} 次 · 休息 {2} 秒",
    "{0}세트 · 목표 {1}회 · 휴식 {2}초"
  ],
  "Serie {0}/{1}": [
    "Set {0}/{1}",
    "第 {0}／{1} 组",
    "세트 {0}/{1}"
  ],
  "Reps.": [
    "Reps",
    "次数",
    "횟수"
  ],
  "Repeticiones realizadas": [
    "Completed reps",
    "实际完成次数",
    "실제 반복 횟수"
  ],
  "Peso (kg)": [
    "Weight (kg)",
    "重量（公斤）",
    "무게(kg)"
  ],
  "Terminar serie": [
    "Finish set",
    "完成本组",
    "세트 완료"
  ],
  "Entrenamiento terminado. ¡Buen trabajo!": [
    "Workout complete. Well done!",
    "健身完成，做得好！",
    "운동 완료. 수고하셨습니다!"
  ],
  "Terminado": [
    "Complete",
    "已完成",
    "완료"
  ],
  "Descanso entre series": [
    "Rest between sets",
    "组间休息",
    "세트 사이 휴식"
  ],
  "Sin entrenamiento": [
    "No workout",
    "暂无健身计划",
    "운동 계획 없음"
  ],
  "Descansando": [
    "Resting",
    "休息中",
    "휴식 중"
  ],
  "Todas las series completadas": [
    "All sets complete",
    "已完成所有组",
    "모든 세트 완료"
  ],
  "Descanso terminado": [
    "Rest complete",
    "休息结束",
    "휴식 종료"
  ],
  "Descanso en pausa": [
    "Rest paused",
    "休息计时已暂停",
    "휴식 타이머 일시정지"
  ],
  "Pulsa «Terminar serie» para iniciar el descanso": [
    "Tap “Finish set” to start resting",
    "点击“完成本组”开始休息",
    "‘세트 완료’를 눌러 휴식을 시작하세요"
  ],
  "Ejercicio": [
    "Exercise",
    "动作",
    "운동"
  ],
  "Segundos": [
    "Seconds",
    "秒",
    "초"
  ],
  "Repeticiones": [
    "Reps",
    "次数",
    "반복 횟수"
  ],
  "Descanso (s)": [
    "Rest (s)",
    "休息（秒）",
    "휴식(초)"
  ],
  "Quitar ejercicio": [
    "Remove exercise",
    "移除动作",
    "운동 삭제"
  ],
  "Editar rutina": [
    "Edit routine",
    "编辑训练",
    "루틴 편집"
  ],
  "Editar entrenamiento": [
    "Edit workout",
    "编辑健身计划",
    "운동 계획 편집"
  ],
  "Añade al menos un ejercicio.": [
    "Add at least one exercise.",
    "请至少添加一个动作。",
    "운동을 하나 이상 추가하세요."
  ],
  "Revisa los valores de los ejercicios.": [
    "Check the exercise values.",
    "请检查动作设置。",
    "운동 설정 값을 확인하세요."
  ],
  "¿Eliminar esta rutina y sus ejercicios?": [
    "Delete this routine and its exercises?",
    "删除该训练及其动作？",
    "이 루틴과 운동을 삭제할까요?"
  ],
  "No se pudieron cargar los tonos.": [
    "Could not load the tones.",
    "无法加载提示音。",
    "소리 목록을 불러올 수 없습니다."
  ],
  "No se pudo reproducir el tono.": [
    "Could not play the tone.",
    "无法播放提示音。",
    "소리를 재생할 수 없습니다."
  ],
  "No se pudo abrir el selector de tonos.": [
    "Could not open the tone picker.",
    "无法打开提示音选择器。",
    "소리 선택기를 열 수 없습니다."
  ],
  "Próxima alarma: {0}": [
    "Next alarm: {0}",
    "下一个闹钟：{0}",
    "다음 알람: {0}"
  ],
  "No hay ninguna alarma programada.": [
    "No alarm scheduled.",
    "未设置闹钟。",
    "예약된 알람이 없습니다."
  ],
  "No se pudo consultar la próxima alarma.": [
    "Could not read the next alarm.",
    "无法查询下一个闹钟。",
    "다음 알람을 확인할 수 없습니다."
  ],
  "No se pudo abrir la app Reloj.": [
    "Could not open the Clock app.",
    "无法打开时钟应用。",
    "시계 앱을 열 수 없습니다."
  ],
  "No se pudieron abrir los ajustes de avisos exactos.": [
    "Could not open exact alarm settings.",
    "无法打开精确闹钟设置。",
    "정확한 알람 설정을 열 수 없습니다."
  ],
  "Predeterminado": [
    "Default",
    "默认",
    "기본값"
  ],
  "Silencio": [
    "Silent",
    "静音",
    "무음"
  ],
  "Tono del dispositivo": [
    "Device tone",
    "设备提示音",
    "기기 소리"
  ],
  "Temporizador activo": [
    "Active timer",
    "运行中的计时器",
    "실행 중인 타이머"
  ],
  "Tiempo restante": [
    "Time remaining",
    "剩余时间",
    "남은 시간"
  ],
  "En pausa": [
    "Paused",
    "已暂停",
    "일시정지됨"
  ],
  "Reanudar": [
    "Resume",
    "继续",
    "계속"
  ],
  "Ha empezado el siguiente intervalo.": [
    "The next interval has started.",
    "下一个计时段已开始。",
    "다음 구간이 시작되었습니다."
  ],
  "Ha terminado el intervalo.": [
    "The interval has ended.",
    "计时段已结束。",
    "구간이 끝났습니다."
  ],
  "Esterilla": [
    "Mat",
    "瑜伽垫",
    "매트"
  ],
  "Silla": [
    "Chair",
    "椅子",
    "의자"
  ],
  "Escalón": [
    "Step",
    "台阶",
    "발판"
  ],
  "Esterilla / Silla": [
    "Mat / chair",
    "瑜伽垫／椅子",
    "매트 / 의자"
  ],
  "Gato-Vaca Segmentado": [
    "Segmented cat–cow",
    "分节猫牛式",
    "분절 고양이-소 자세"
  ],
  "Mueve vértebra a vértebra en esterilla": [
    "Move one vertebra at a time on a mat.",
    "在垫上逐节活动脊柱。",
    "매트에서 척추를 한 마디씩 움직이세요."
  ],
  "Extensión Torácica en Silla": [
    "Chair thoracic extension",
    "椅上胸椎伸展",
    "의자 흉추 펴기"
  ],
  "Codos en asiento, abre pecho y dorsal": [
    "Rest your elbows on the seat and open your chest.",
    "手肘放在椅面上，打开胸背。",
    "팔꿈치를 의자에 올리고 가슴을 펴세요."
  ],
  "Enhebrar la Aguja (Rotación)": [
    "Thread the needle",
    "穿针式旋转",
    "바늘 꿰기 자세"
  ],
  "Giro torácico profundo en cuadrupedia": [
    "Rotate your upper back on all fours.",
    "四点跪姿，转动胸椎。",
    "네발 자세에서 등 위쪽을 돌리세요."
  ],
  "Libro Abierto (Open Book)": [
    "Open book",
    "开书式",
    "오픈북 스트레칭"
  ],
  "Tumbado de lado, abre brazo en arco": [
    "Lie on your side and arc your arm open.",
    "侧卧，手臂画弧打开。",
    "옆으로 누워 팔을 원호로 펼치세요."
  ],
  "Rotación Torácica en Silla": [
    "Chair thoracic rotation",
    "坐姿胸椎旋转",
    "의자 흉추 돌리기"
  ],
  "Sentado, manos tras nuca, gira sin mover pelvis": [
    "Sit with hands behind your head and rotate without moving your hips.",
    "坐姿，双手放在脑后，保持骨盆不动并转体。",
    "앉아서 손을 머리 뒤에 두고 골반을 고정한 채 돌리세요."
  ],
  "CARs Cervicales y Torácicos": [
    "Neck and upper-back circles",
    "颈胸椎绕环",
    "목과 등 상부 돌리기"
  ],
  "Círculos lentos y amplios sentado en silla": [
    "Make slow, wide circles while seated.",
    "坐在椅上缓慢画大圈。",
    "의자에 앉아 천천히 크게 원을 그리세요."
  ],
  "Escorpión Dinámico": [
    "Dynamic scorpion",
    "动态蝎子式",
    "동적 전갈 자세"
  ],
  "Boca abajo en esterilla, lleva pie a mano opuesta": [
    "Lie face down and reach a foot toward the opposite hand.",
    "俯卧，脚向对侧手靠近。",
    "엎드려 발을 반대쪽 손 쪽으로 보내세요."
  ],
  "Círculos Escapulares en Silla": [
    "Chair shoulder-blade circles",
    "椅上肩胛绕环",
    "의자 견갑골 돌리기"
  ],
  "Manos en silla, retrae y empuja escápulas": [
    "Place your hands on a chair and move your shoulder blades in and out.",
    "双手扶椅，收拢并推出肩胛骨。",
    "손을 의자에 올리고 견갑골을 모았다가 벌리세요."
  ],
  "Ángeles en el Suelo (Floor Angels)": [
    "Floor angels",
    "地板天使",
    "바닥 천사 자세"
  ],
  "Tumbado boca arriba, desliza brazos pegados": [
    "Lie face up and slide your arms along the floor.",
    "仰卧，手臂贴地滑动。",
    "등을 대고 누워 팔을 바닥에 붙인 채 움직이세요."
  ],
  "CARs de Hombro en Cuadrupedia": [
    "Shoulder circles on all fours",
    "四点跪姿肩部绕环",
    "네발 자세 어깨 돌리기"
  ],
  "Círculo articular completo sin girar tronco": [
    "Circle your shoulder without twisting your torso.",
    "肩部画完整圆圈，躯干不转。",
    "몸통을 비틀지 않고 어깨를 돌리세요."
  ],
  "Perro Boca Abajo a Cobra": [
    "Downward dog to cobra",
    "下犬式转眼镜蛇式",
    "다운독에서 코브라 자세로"
  ],
  "Transición fluida de hombros y columna": [
    "Move smoothly through the shoulders and spine.",
    "让肩和脊柱流畅过渡。",
    "어깨와 척추를 부드럽게 움직이세요."
  ],
  "Apertura de Dorsal en Silla": [
    "Chair lat stretch",
    "椅上背阔肌伸展",
    "의자 광배근 스트레칭"
  ],
  "Manos en respaldo, baja pecho entre brazos": [
    "Hold the chair back and lower your chest between your arms.",
    "手扶椅背，胸部向两臂之间下沉。",
    "등받이를 잡고 팔 사이로 가슴을 낮추세요."
  ],
  "Movilidad de Muñecas y Antebrazos": [
    "Wrist and forearm mobility",
    "手腕与前臂活动",
    "손목과 팔뚝 풀기"
  ],
  "En cuadrupedia, balancea peso suavemente": [
    "On all fours, gently shift your weight.",
    "四点跪姿，轻轻转移重心。",
    "네발 자세에서 체중을 부드럽게 옮기세요."
  ],
  "Rotación Interna de Hombro (Sleeper)": [
    "Sleeper stretch",
    "侧卧肩内旋拉伸",
    "슬리퍼 스트레칭"
  ],
  "Tumbado de lado, presión suave en muñeca": [
    "Lie on your side and gently press your wrist.",
    "侧卧，轻压手腕。",
    "옆으로 누워 손목을 가볍게 누르세요."
  ],
  "World's Greatest Stretch": [
    "World’s greatest stretch",
    "弓步转体拉伸",
    "런지 회전 스트레칭"
  ],
  "Zancada profunda + codo al suelo + giro": [
    "Take a deep lunge, lower your elbow and rotate.",
    "深弓步，手肘下沉后转体。",
    "깊게 런지한 뒤 팔꿈치를 낮추고 몸을 돌리세요."
  ],
  "Transiciones Cadera 90/90": [
    "90/90 hip switches",
    "髋部 90/90 转换",
    "90/90 고관절 전환"
  ],
  "Sentado en esterilla, rota ambas piernas": [
    "Sit on a mat and rotate both legs from side to side.",
    "坐在垫上，双腿一起换向。",
    "매트에 앉아 두 다리를 양쪽으로 돌리세요."
  ],
  "Zancada Baja con Báscula Pélvica": [
    "Low lunge with pelvic tilt",
    "低弓步骨盆后倾",
    "골반 기울이기 로우 런지"
  ],
  "Retroversión pélvica y brazo arriba": [
    "Tuck your pelvis and reach one arm up.",
    "骨盆后倾，一臂上举。",
    "골반을 뒤로 말고 한 팔을 위로 뻗으세요."
  ],
  "Balanceo de Rana (Frog Rocking)": [
    "Frog rocking",
    "青蛙式摆动",
    "개구리 자세 흔들기"
  ],
  "Rodillas abiertas en esterilla, cadera atrás": [
    "Spread your knees on the mat and rock your hips back.",
    "在垫上分开双膝，臀部向后。",
    "매트에서 무릎을 벌리고 엉덩이를 뒤로 보내세요."
  ],
  "CARs de Cadera en Cuadrupedia": [
    "Hip circles on all fours",
    "四点跪姿髋关节绕环",
    "네발 자세 고관절 돌리기"
  ],
  "Círculos amplios de cadera sin arquear": [
    "Draw large hip circles without arching your back.",
    "髋部画大圈，背部保持稳定。",
    "허리를 꺾지 않고 고관절로 큰 원을 그리세요."
  ],
  "Figura 4 Dinámica en Silla": [
    "Dynamic chair figure four",
    "椅上动态四字拉伸",
    "의자에서 동적 4자 스트레칭"
  ],
  "Tobillo sobre rodilla, inclina torso recto": [
    "Cross an ankle over a knee and hinge forward with a straight back.",
    "脚踝搭在另一侧膝上，背部挺直前倾。",
    "발목을 반대쪽 무릎에 올리고 등을 편 채 앞으로 기울이세요."
  ],
  "Balanceo de Aductor (Adductor Rockback)": [
    "Adductor rock-back",
    "内收肌后坐拉伸",
    "내전근 뒤로 앉기"
  ],
  "Una pierna extendida lateral, cadera atrás": [
    "Extend one leg to the side and rock your hips back.",
    "一腿侧伸，臀部向后。",
    "한 다리를 옆으로 뻗고 엉덩이를 뒤로 보내세요."
  ],
  "Sentadilla Profunda con Apoyo": [
    "Supported deep squat",
    "辅助深蹲",
    "지지대를 잡고 깊게 스쿼트"
  ],
  "Sujeta patas de silla y abre rodillas": [
    "Hold the chair legs and gently open your knees.",
    "扶住椅腿，双膝向外打开。",
    "의자 다리를 잡고 무릎을 부드럽게 벌리세요."
  ],
  "Dorsiflexión de Tobillo en Escalón": [
    "Step ankle dorsiflexion",
    "台阶踝背屈",
    "발판 발목 굽힘"
  ],
  "Lleva rodilla adelante sin levantar talón": [
    "Move your knee forward without lifting your heel.",
    "膝盖向前，脚跟保持贴地。",
    "뒤꿈치를 들지 말고 무릎을 앞으로 보내세요."
  ],
  "Sentadilla Cosaca Suave": [
    "Gentle Cossack squat",
    "轻柔哥萨克深蹲",
    "가벼운 코사크 스쿼트"
  ],
  "Desplaza peso lado a lado manteniendo talones": [
    "Shift your weight side to side, keeping your heels down.",
    "左右移动重心，脚跟不抬起。",
    "뒤꿈치를 붙인 채 체중을 좌우로 옮기세요."
  ],
  "Círculos de Tobillo y Dedos": [
    "Ankle and toe circles",
    "脚踝与脚趾绕环",
    "발목과 발가락 돌리기"
  ],
  "Apoya punta en escalón y moviliza arco": [
    "Rest your toes on a step and move the arch of your foot.",
    "脚尖扶在台阶上，活动足弓。",
    "발끝을 발판에 대고 발바닥 아치를 움직이세요."
  ],
  "Sentadilla con Rotación de Rodilla": [
    "Squat with knee rotation",
    "深蹲转膝",
    "스쿼트 무릎 회전"
  ],
  "En sentadilla profunda, lleva una rodilla al suelo": [
    "In a deep squat, lower one knee toward the floor.",
    "深蹲时一侧膝盖朝地面下放。",
    "깊게 앉아서 한 무릎을 바닥 쪽으로 내리세요."
  ],
  "Extensión de Rodilla en Escalón": [
    "Step knee extension",
    "台阶伸膝",
    "발판 무릎 펴기"
  ],
  "Talón en escalón, bloquea y suelta suave": [
    "Rest your heel on a step, then gently straighten and release your knee.",
    "脚跟放在台阶上，轻轻伸直并放松膝盖。",
    "뒤꿈치를 발판에 올리고 무릎을 부드럽게 폈다가 풀어 주세요."
  ],
  "Squat to Stand (De Pinza a Sentadilla)": [
    "Squat to stand",
    "深蹲起立",
    "스쿼트에서 일어서기"
  ],
  "Agarra punteras y baja cadera alternando": [
    "Hold your toes and alternate lowering and lifting your hips.",
    "握住脚趾，上下移动臀部。",
    "발끝을 잡고 엉덩이를 낮췄다가 올리세요."
  ],
  "Caminata de Gusano (Inchworms)": [
    "Inchworms",
    "尺蠖爬行",
    "인치웜"
  ],
  "Activa isquios, abdomen y hombros": [
    "Engage your hamstrings, core and shoulders.",
    "激活腘绳肌、核心和肩部。",
    "허벅지 뒤쪽, 코어, 어깨에 힘을 주세요."
  ],
  "Bisagra de Isquios en Silla": [
    "Chair hamstring hinge",
    "椅上腘绳肌拉伸",
    "의자 햄스트링 힌지"
  ],
  "Talón sobre asiento, inclina pelvis atrás": [
    "Put a heel on the seat and hinge at the hips.",
    "脚跟放在椅面上，髋部折叠。",
    "뒤꿈치를 의자에 올리고 엉덩이 관절을 접으세요."
  ],
  "Buenos Días Lentos (Bisagra)": [
    "Slow good mornings",
    "慢速早安式",
    "천천히 굿모닝"
  ],
  "Manos tras nuca, empuja cadera atrás": [
    "With hands behind your head, send your hips back.",
    "双手放脑后，臀部向后。",
    "손을 머리 뒤에 두고 엉덩이를 뒤로 보내세요."
  ],
  "Caminata del Elefante (Elephant Walks)": [
    "Elephant walks",
    "大象走",
    "엘리펀트 워크"
  ],
  "Manos en esterilla o silla, estira una rodilla": [
    "With hands on a mat or chair, straighten one knee at a time.",
    "手撑垫子或椅子，交替伸直膝盖。",
    "손을 매트나 의자에 대고 무릎을 번갈아 펴세요."
  ],
  "Flow Articular Completo": [
    "Full-body mobility flow",
    "全身关节活动组合",
    "전신 가동성 흐름"
  ],
  "Bisagra -> Sentadilla profunda -> Alcance arriba": [
    "Hinge, lower into a deep squat, then reach up.",
    "屈髋、深蹲，再向上伸手。",
    "엉덩이를 접고 깊게 앉은 뒤 위로 뻗으세요."
  ],
  "Estiramiento Lateral en Arco": [
    "Side bend reach",
    "侧弯伸展",
    "옆구리 늘리기"
  ],
  "Cruza pierna atrás y alarga todo el costado": [
    "Cross one leg behind and lengthen your side.",
    "一腿交叉放在后方，伸展体侧。",
    "한 다리를 뒤로 교차하고 옆구리를 길게 늘리세요."
  ],
  "Puente Articulado Vértebra a Vértebra": [
    "Segmented bridge",
    "分节臀桥",
    "분절 브리지"
  ],
  "Sube y baja pelvis muy lento en esterilla": [
    "Raise and lower your pelvis slowly on a mat.",
    "在垫上缓慢抬高并放下骨盆。",
    "매트에서 골반을 아주 천천히 올렸다가 내리세요."
  ],
  "Flexión Lateral de Cuello": [
    "Side neck stretch",
    "颈部侧向拉伸",
    "목 옆 스트레칭"
  ],
  "Sentado, mano guía la cabeza sin forzar": [
    "Sit and gently guide your head with one hand.",
    "坐姿，用手轻轻引导头部倾斜。",
    "앉아서 손으로 머리를 부드럽게 기울이세요."
  ],
  "Postura del Gato Mantenida": [
    "Cat pose hold",
    "猫式保持",
    "고양이 자세 유지"
  ],
  "Redondea la espalda y sostén la posición": [
    "Round your back and hold.",
    "拱起背部并保持。",
    "등을 둥글게 말고 자세를 유지하세요."
  ],
  "Rotación de Tronco en Silla": [
    "Seated torso rotation",
    "坐姿躯干旋转",
    "의자에서 몸통 돌리기"
  ],
  "Gira desde la cintura, pelvis quieta": [
    "Rotate from your waist while keeping your pelvis still.",
    "从腰部转体，骨盆保持不动。",
    "골반을 고정하고 허리부터 돌리세요."
  ],
  "Postura del Niño": [
    "Child’s pose",
    "婴儿式",
    "아기 자세"
  ],
  "Rodillas abiertas, brazos estirados al frente": [
    "Spread your knees and reach your arms forward.",
    "双膝分开，双臂向前伸展。",
    "무릎을 벌리고 두 팔을 앞으로 뻗으세요."
  ],
  "Estiramiento Cruzado de Hombro": [
    "Cross-body shoulder stretch",
    "横臂肩部拉伸",
    "팔을 가슴 앞으로 당기는 어깨 스트레칭"
  ],
  "Brazo cruza el pecho, mano opuesta guía": [
    "Bring an arm across your chest and guide it with the other hand.",
    "一臂横过胸前，另一手轻扶。",
    "팔을 가슴 앞으로 넘기고 반대 손으로 가볍게 당기세요."
  ],
  "Tríceps y Dorsal tras la Nuca": [
    "Overhead triceps and lat stretch",
    "头后肱三头肌与背阔肌拉伸",
    "머리 위 삼두근과 광배근 스트레칭"
  ],
  "Codo apunta arriba, empuja suave": [
    "Point your elbow up and press gently.",
    "手肘朝上，轻轻施压。",
    "팔꿈치를 위로 향하고 부드럽게 누르세요."
  ],
  "Pecho Abierto, Manos Entrelazadas": [
    "Clasped-hand chest stretch",
    "背后交握扩胸",
    "등 뒤 손 깍지 가슴 스트레칭"
  ],
  "Manos tras la espalda, junta escápulas": [
    "Clasp hands behind your back and draw your shoulder blades together.",
    "双手在背后交握，收拢肩胛骨。",
    "등 뒤에서 손을 깍지 끼고 견갑골을 모으세요."
  ],
  "Muñeca y Antebrazo Extendidos": [
    "Wrist and forearm stretch",
    "手腕与前臂拉伸",
    "손목과 팔뚝 스트레칭"
  ],
  "Brazo recto, dedos hacia atrás": [
    "Straighten your arm and draw your fingers back.",
    "伸直手臂，轻轻向后拉手指。",
    "팔을 펴고 손가락을 뒤쪽으로 당기세요."
  ],
  "Flexor de Cadera en Zancada": [
    "Lunge hip-flexor stretch",
    "弓步髋屈肌拉伸",
    "런지 고관절 굽힘근 스트레칭"
  ],
  "Zancada baja, cadera hacia adelante": [
    "In a low lunge, move your hips forward.",
    "低弓步时，髋部向前。",
    "낮게 런지한 채 골반을 앞으로 보내세요."
  ],
  "Paloma Sentado en Silla": [
    "Chair pigeon stretch",
    "椅上鸽式",
    "의자 비둘기 자세"
  ],
  "Tobillo sobre rodilla, inclina el torso": [
    "Cross an ankle over a knee and lean forward.",
    "脚踝搭在另一侧膝上，上身前倾。",
    "발목을 반대쪽 무릎에 올리고 상체를 앞으로 기울이세요."
  ],
  "Mariposa Sentada": [
    "Seated butterfly",
    "坐姿蝴蝶式",
    "앉아서 나비 자세"
  ],
  "Plantas juntas, rodillas caen con su peso": [
    "Bring your soles together and let your knees relax outward.",
    "两脚掌相对，让双膝自然向外。",
    "발바닥을 맞대고 무릎이 자연스럽게 벌어지게 하세요."
  ],
  "Glúteo Abrazando Rodilla": [
    "Knee-to-chest glute stretch",
    "抱膝臀部拉伸",
    "무릎 당기기 엉덩이 스트레칭"
  ],
  "Tumbado boca arriba, lleva rodilla al pecho": [
    "Lie face up and bring one knee toward your chest.",
    "仰卧，将一侧膝盖拉向胸口。",
    "바로 누워 한 무릎을 가슴 쪽으로 당기세요."
  ],
  "Isquiotibiales en Escalón": [
    "Step hamstring stretch",
    "台阶腘绳肌拉伸",
    "발판 햄스트링 스트레칭"
  ],
  "Talón en escalón, espalda recta, bisagra": [
    "Rest your heel on a step and hinge forward with a straight back.",
    "脚跟放在台阶上，背部挺直前倾。",
    "뒤꿈치를 발판에 올리고 등을 편 채 앞으로 기울이세요."
  ],
  "Cuádriceps de Pie": [
    "Standing quad stretch",
    "站姿股四头肌拉伸",
    "서서 허벅지 앞쪽 스트레칭"
  ],
  "Sujeto a la silla, talón al glúteo": [
    "Hold a chair and bring a heel toward your glutes.",
    "扶椅，将脚跟拉向臀部。",
    "의자를 잡고 뒤꿈치를 엉덩이 쪽으로 당기세요."
  ],
  "Gemelo con Apoyo en Silla": [
    "Chair-supported calf stretch",
    "扶椅小腿拉伸",
    "의자 지지 종아리 스트레칭"
  ],
  "Manos en silla, talón atrás firme en el suelo": [
    "Hold a chair and keep your back heel firmly down.",
    "双手扶椅，后脚跟踩实地面。",
    "의자를 잡고 뒤쪽 발의 뒤꿈치를 바닥에 붙이세요."
  ],
  "Tibial Anterior Arrodillado": [
    "Kneeling shin stretch",
    "跪姿胫前肌拉伸",
    "무릎 꿇고 정강이 스트레칭"
  ],
  "Empeine apoyado, siéntate suave hacia atrás": [
    "Rest on the tops of your feet and gently sit back.",
    "脚背贴地，轻轻向后坐。",
    "발등을 바닥에 대고 부드럽게 뒤로 앉으세요."
  ],
  "Espalda Baja Abrazando Rodillas": [
    "Knees-to-chest lower-back stretch",
    "双膝抱胸下背拉伸",
    "두 무릎 당기기 허리 스트레칭"
  ],
  "Tumbado boca arriba, rodillas al pecho": [
    "Lie face up and draw both knees to your chest.",
    "仰卧，将双膝拉向胸部。",
    "바로 누워 두 무릎을 가슴 쪽으로 당기세요."
  ],
  "Pinza de Pie Suave": [
    "Gentle standing forward fold",
    "轻柔站姿前屈",
    "가벼운 서서 앞으로 접기"
  ],
  "Rodillas blandas, deja caer el peso del torso": [
    "Soften your knees and let your upper body hang.",
    "膝盖微弯，让上身自然下垂。",
    "무릎을 살짝 굽히고 상체를 편하게 늘어뜨리세요."
  ],
  "Niño con Brazos Extendidos": [
    "Extended child’s pose",
    "伸臂婴儿式",
    "팔 뻗은 아기 자세"
  ],
  "Alarga dorsal y costados al máximo": [
    "Reach forward to lengthen your back and sides.",
    "双臂前伸，拉长背部和体侧。",
    "앞으로 손을 뻗어 등과 옆구리를 길게 늘리세요."
  ],
  "Estiramiento Lateral de Pie": [
    "Standing side stretch",
    "站姿体侧拉伸",
    "서서 옆구리 스트레칭"
  ],
  "Un brazo en arco por encima de la cabeza": [
    "Arc one arm over your head.",
    "一臂举过头顶画弧。",
    "한 팔을 머리 위로 둥글게 뻗으세요."
  ]
};
const languages = ['es-ES', 'en', 'zh-Hans', 'ko-KR'];
let language = 'es-ES';
try {
  const preferred = localStorage.getItem('ritmo_language');
  if (languages.includes(preferred)) language = preferred;
} catch {}

function tr(key, ...values) {
  const label = translations[key]?.[languages.indexOf(language) - 1] || key;
  return label.replace(/\{(\d+)\}/g, (_, index) => values[index] ?? '');
}

const staticText = [];
const textWalker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
while (textWalker.nextNode()) {
  const node = textWalker.currentNode;
  if (Object.hasOwn(translations, node.nodeValue.trim())) {
    staticText.push([node, node.nodeValue]);
  }
}
const staticLabels = [...document.querySelectorAll('[aria-label]')]
  .map(element => [element, element.getAttribute('aria-label')]);

function applyLanguage(value) {
  if (!languages.includes(value)) return;
  language = value;
  document.documentElement.lang = value;
  for (const [node, source] of staticText) {
    const label = source.trim();
    node.nodeValue = source.replace(label, tr(label));
  }
  for (const [element, label] of staticLabels) element.setAttribute('aria-label', tr(label));
}

applyLanguage(language);
