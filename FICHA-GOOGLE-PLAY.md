# Ritmo en Google Play

Borrador de textos y declaraciones para completar la ficha de Ritmo que el titular ya creó en Play Console.

## Ficha en español

- **Nombre** · Ritmo
- **Descripción breve** · Registra entrenamientos, practica movilidad y concéntrate con Pomodoro.

**Descripción completa**

Ritmo reúne en una sola app tres herramientas para tu día.

- **Gimnasio.** Crea entrenamientos, reutiliza ejercicios y anota series, repeticiones, cargas y tiempos. Organiza los descansos y consulta las estadísticas y el historial de tus sesiones.
- **Despertar.** Empieza con una secuencia guiada de movilidad o crea tus propias rutinas con tiempos y pausas personalizados.
- **Pomodoro.** Configura tus intervalos de concentración y descanso y sigue cada ciclo con el temporizador.

Puedes usar Ritmo sin cuenta. Si creas una cuenta y verificas el correo, puedes sincronizar las rutinas y sesiones de Gimnasio entre Android y web. Despertar y Pomodoro guardan sus datos en el dispositivo.

- **Categoría propuesta** · Salud y bienestar.
- **Correo de soporte público** · ritmo@friendsinmotion.com.
- **Sitio web** · https://ritmo.friendsinmotion.com/
- **Privacidad** · https://ritmo.friendsinmotion.com/privacidad.html
- **Eliminación de cuenta** · https://ritmo.friendsinmotion.com/eliminar-cuenta.html

**Material gráfico** · Icono de 512 × 512 y gráfica destacada de 1024 × 500 en el paquete de ficha. Las capturas definitivas deben mostrar la app Android con datos ficticios. Preparar Gimnasio con una rutina e historial, Despertar con una secuencia guiada y Pomodoro con un ciclo.

## Traducciones

### English

**Short description** · Log workouts, practice mobility and focus with Pomodoro.

**Full description**

Ritmo brings three tools together for your day. Build Gym workouts, reuse exercises and record sets, reps, loads and times. Time your rests and review your session history and statistics. Use Wake Up for guided mobility or create your own routines with custom intervals. Set focus and break times in Pomodoro and follow each cycle.

You can use Ritmo without an account. Create an account and verify your email to sync Gym workouts and sessions between Android and the web. Wake Up and Pomodoro store their data on your device.

### 简体中文

**简短说明** · 记录健身训练，练习身体活动度，使用番茄钟专注。

**完整说明**

Ritmo 将三项日常工具整合到一个应用中。在「健身」中创建训练计划、重复使用动作，记录组数、次数、负重和时长。为休息计时，并查看训练记录和统计数据。「晨间唤醒」提供活动度练习，你也可以创建带有自定义计时和间歇的个人计划。使用番茄钟设置专注和休息时长，跟踪每个周期。

无需账号即可使用 Ritmo。注册并验证邮箱后，可在 Android 和网页端同步健身计划和记录。「晨间唤醒」和番茄钟的数据保存在设备上。

### 한국어

**짧은 설명** · 운동을 기록하고, 가볍게 몸을 풀고, 포모도로로 집중하세요.

**전체 설명**

Ritmo는 일상에 필요한 세 가지 도구를 한 앱에 담았습니다. 운동 계획을 만들고 동작을 재사용하며 세트, 반복 횟수, 무게와 시간을 기록하세요. 휴식 시간을 재고 운동 기록과 통계를 확인할 수 있습니다. 아침에는 안내에 따라 몸을 풀거나 시간과 휴식을 정해 나만의 루틴을 만들어 보세요. 포모도로에서는 집중과 휴식 시간을 설정하고 각 사이클을 확인할 수 있습니다.

계정 없이도 Ritmo를 사용할 수 있습니다. 계정을 만들고 이메일을 인증하면 Android와 웹에서 운동 계획과 기록을 동기화할 수 있습니다. 아침 루틴과 포모도로 데이터는 기기에 저장됩니다.

## Declaraciones de Play Console

| Formulario | Borrador basado en el código | Qué queda por confirmar |
|---|---|---|
| Seguridad de los datos | Declarar la recogida opcional de nombre, correo, ID de usuario, información de actividad física y diagnósticos técnicos según el desglose de abajo. Las conexiones de la app con Firebase usan HTTPS. La eliminación puede iniciarse en la app y en la web. | Confirmar si los metadatos operativos de Firebase se procesan solo por cuenta de Ritmo antes de cerrar la respuesta sobre datos compartidos. |
| Salud | «Actividad física» por las rutinas de movilidad y el registro de ejercicios, series, tiempos y cargas. | Revisar la declaración con la versión final. La app no diagnostica ni ofrece atención clínica. |
| Publicidad | **No, mi aplicación no contiene anuncios**. La revisión del AAB 1.0.2 (código 3) y sus integraciones no identificó anuncios ni un SDK publicitario. | El titular confirmó que guardó la declaración en Play Console. |
| Acceso a la app | Gimnasio, Despertar y Pomodoro funcionan en modo local. Para probar la sincronización hacen falta credenciales de una cuenta de revisión verificada, con una rutina ficticia. | Facilitar las credenciales por el canal privado de Play Console. Reservar la cuenta para revisión y evitar usarla en demostraciones de borrado definitivo. |
| Clasificación y público | Describir los ejercicios, temporizadores y registro de entrenamientos según el cuestionario. | Confirmar los grupos de edad, países y precio antes de enviar. |

[Seguridad de los datos](https://support.google.com/googleplay/android-developer/answer/10787469) · [Declaración de salud](https://support.google.com/googleplay/android-developer/answer/14738291) · [Acceso y contenido de la app](https://support.google.com/googleplay/android-developer/answer/9859455)

### Seguridad de los datos de la versión 1.0.2

| Tipo de dato de Play | Qué recoge Ritmo | Finalidad |
|---|---|---|
| Nombre | Alias visible que el usuario elige al crear su cuenta y que se guarda como `displayName`. | Gestión de cuentas. |
| Dirección de correo electrónico | Correo asociado a la cuenta para acceso, verificación y recuperación. | Gestión de cuentas. |
| IDs de usuario | Identificador de Firebase que vincula la cuenta a su copia de Gimnasio y al indicador técnico de cierre si se elimina. | Gestión de cuentas, funcionalidad de la aplicación y prevención de usos indebidos. |
| Información de actividad física | Rutinas y sesiones de Gimnasio, con ejercicios, fechas, series, repeticiones, tiempos y cargas que introduce el usuario. | Funcionalidad de la aplicación. |

Estos datos se recogen cuando el usuario decide activar la cuenta o sincronizar. El formulario puede declararlos como opcionales y de tratamiento no efímero. Los datos de Despertar y Pomodoro se guardan en el dispositivo. Para la pregunta sobre eliminación, usar la [página pública de eliminación de cuenta](https://ritmo.friendsinmotion.com/eliminar-cuenta.html). La página describe qué se borra y el indicador técnico que se conserva.

#### Datos técnicos de Firebase

Se revisó el SDK web de Firebase 13.4.0 incluido en el AAB y se registraron los nombres de las cabeceras con respuestas simuladas. El arranque en modo invitado no hizo peticiones a Firebase en esa prueba. La recuperación de contraseña, el acceso y la lectura de Gimnasio sí las hicieron. La prueba se ejecutó localmente con una cuenta ficticia y sin enviar datos a Google.

| Datos técnicos | Qué se verificó | Respuesta propuesta en Play Console |
|---|---|---|
| Versión del SDK, plataforma, idioma y datos de actividad del SDK | Authentication envía versión e idioma y puede adjuntar los días en que estuvo activo el cliente junto con los datos de plataforma y versión. Firestore Lite adjunta la versión del cliente. | **Información y rendimiento de la aplicación → Diagnósticos**, recogida opcional. Declarar prevención del fraude y seguridad por el acceso, y analítica técnica por los datos de adopción y mantenimiento del SDK. |
| Dirección IP y agente de usuario de la conexión de Authentication | Firebase los usa para proteger altas e inicios de sesión y conserva las IP registradas unas semanas. El código de Ritmo revisado no deduce la ubicación a partir de la IP. | Incluir su uso de seguridad en el inventario técnico. No añadir **Ubicación aproximada** por la mera IP. Si se confirma que el proveedor la usa para inferir la ubicación de los usuarios en esta integración, declarar ese uso. |
| ID de aplicación web de Firebase y credenciales de sesión | Authentication y Firestore adjuntan el mismo ID de aplicación del proyecto. Firestore recibe un token que autentica la sesión y vincula la solicitud a la cuenta. | Mantener **IDs de usuario** por el identificador de cuenta. El ID de aplicación es común a todas las instalaciones. No se detectó en esta integración un ID de instalación de Firebase o de publicidad. |

Para **Diagnósticos**, declarar tratamiento no efímero como opción conservadora, porque Firebase conserva registros técnicos y la prueba local no confirma el plazo de conservación de cada cabecera. La revisión del AAB no encontró Google Analytics, Crashlytics, Performance Monitoring ni un SDK de publicidad activo. El uso técnico descrito no implica que Ritmo recoja registros de fallos o mida campañas. [Definiciones y uso de direcciones IP en Play Console](https://support.google.com/googleplay/android-developer/answer/10787469) · [Datos y conservación en Firebase](https://firebase.google.com/support/privacy)

**Datos compartidos.** La excepción de proveedor de servicios de Play se aplica a los datos que Google trata por cuenta de Ritmo, como los datos de cliente usados para gestionar cuentas y alojar las rutinas. Esa transferencia sigue siendo recogida. Antes de marcar «No» globalmente, confirmar si Google usa para fines propios algún metadato técnico de usuario de esta integración y, si es así, declarar como compartido el tipo de dato correspondiente. La documentación pública confirma el uso técnico general, pero no identifica el tratamiento contractual de cada cabecera de esta compilación. [Criterio de Play sobre proveedores](https://support.google.com/googleplay/android-developer/answer/10787469) · [Condiciones de tratamiento de Firebase](https://firebase.google.com/terms/data-processing-terms)

### Instrucciones para el equipo de revisión

Texto para pegar en **Acceso a la aplicación** junto con una cuenta ficticia verificada. Las credenciales se facilitan únicamente en los campos privados de Play Console.

> Gym, Wake Up and Pomodoro are available without signing in. To test Gym synchronization, open the Gym tab and tap “Sincronizar con correo”. Tap “Iniciar sesión” and enter the supplied test account credentials. The account email is already verified. Tap “Sincronizar ahora” to run a sync, then open “Mi cuenta” to see the last synchronization time.

## Revisión del paquete Android

Play Console aceptó el AAB firmado `ritmo-1.0.2-3-play-firmado.aab`. Usa `ritmo.friendsinmotion.com`, `versionName 1.0.2`, `versionCode 3`, API mínima 24 y API objetivo 36. El titular compartió el enlace de prueba interna, instaló Ritmo desde Google Play y confirmó que abrió correctamente.

Esta versión tiene `minifyEnabled false` y el AAB no contiene archivo de desofuscación. El aviso de Play Console sobre R8 o ProGuard no requiere subir un archivo para esta compilación. [Ayuda sobre desofuscación](https://support.google.com/googleplay/android-developer/answer/9848633)

La app de Play y la instalación de desarrollo tienen identificadores distintos. El almacenamiento local queda separado. Al iniciar sesión con la misma cuenta se pueden recuperar los datos de Gimnasio que ya se sincronizaron. Exporta cualquier dato que solo exista localmente antes de retirar una instalación.

La clave de subida de Ritmo se guardó fuera del repositorio en `%LOCALAPPDATA%\Ritmo\Signing`. Su contraseña está cifrada por DPAPI y ligada al usuario de Windows actual. El certificado público se puede compartir con Play si lo solicita. Para mantener acceso desde otro equipo, conserva una copia protegida de la clave y la contraseña en un lugar que controle el titular.

| Permisos del manifiesto combinado | Uso previsto |
|---|---|
| `INTERNET` | Autenticación y sincronización con Firebase. |
| `POST_NOTIFICATIONS`, `VIBRATE`, `WAKE_LOCK` | Avisos y vibración de temporizadores, con los permisos del sistema correspondientes. |
| `SCHEDULE_EXACT_ALARM`, `RECEIVE_BOOT_COMPLETED` | Avisos de temporizador, ajuste especial de Android y recuperación de avisos programados tras el reinicio. |
| `SET_ALARM` | Abrir la app Reloj para configurar una alarma. |
| `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` | Permiso interno del mecanismo de receptores de AndroidX. |

El paquete no contiene bibliotecas nativas. El manifiesto permite las copias del sistema. Revisar qué conserva y restaura Android antes de decidir si se excluyen datos locales.

## Orden de puesta en marcha

1. Abrir Play Console con la cuenta de desarrollador existente. Comprobar la verificación y si ya hay una ficha de Ritmo. El correo público de soporte se configura por separado en los detalles de contacto de la ficha.
2. Confirmar el responsable legal, la categoría, el público, los países y el precio. Incorporar privacidad y eliminación al apartado de contenido.
3. Crear la ficha de Ritmo como aplicación en español. Al subir el AAB de prueba interna, usar Play App Signing con la clave de firma que genera Google. La clave de subida ya firmó el archivo que recibe Play.
4. Con la instalación inicial confirmada, repetir las [pruebas Android](PRUEBAS-PUBLICACION.md) con la versión distribuida por Play y preparar las capturas con datos ficticios.
5. Si la cuenta personal está sujeta al requisito de pruebas cerradas, mantener al menos 12 probadores inscritos durante 14 días consecutivos antes de solicitar producción.

[Alta de desarrollador](https://support.google.com/googleplay/android-developer/answer/6112435) · [Firma](https://support.google.com/googleplay/android-developer/answer/9842756) · [Requisitos de prueba](https://support.google.com/googleplay/android-developer/answer/14151465)

**Notas para la prueba interna en español**

Versión de prueba de Ritmo. Incluye Gimnasio, Despertar y Pomodoro, sincronización opcional de Gimnasio entre Android y web y gestión de cuenta desde Ajustes.
