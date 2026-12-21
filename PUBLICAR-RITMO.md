# Publicar Ritmo

## Google Play

La web pública está en [ritmo.friendsinmotion.com](https://ritmo.friendsinmotion.com/) (OVH). El código se registra en [GitHub](https://github.com/NiznesCode/ritmo) y las cuentas y la sincronización de Gimnasio usan Firebase. Se ha comprobado el acceso y la sincronización de borrados en ambas direcciones con un móvil Android y la web pública.

Abre [la lista de publicación](CHECKLIST-RITMO.html) en un navegador para consultar y actualizar los seis bloques de trabajo. Los estados de esa página son locales a cada navegador y se pueden exportar como JSON.

La [ficha de Google Play](FICHA-GOOGLE-PLAY.md) incluye las descripciones en los cuatro idiomas, el inventario para Seguridad de los datos y la revisión del manifiesto Android. El [informe de pruebas](PRUEBAS-PUBLICACION.md) distingue lo verificado en web y Firebase de lo pendiente en Android. Para continuar en Play Console hay que usar la cuenta de desarrollador existente, asociada a otro correo. El contacto público de Ritmo es `ritmo@friendsinmotion.com`.

- [x] Compilar la versión de distribución de Android con `bundleRelease`. El paquete generado apunta a Android 16 (API 36) e incluye la versión de Ritmo con Mi cuenta y el selector de inicio de Despertar. [API objetivo](https://support.google.com/googleplay/android-developer/answer/11926878)
- [x] Recompilar y firmar el AAB de prueba interna con la clave de subida. Se verificaron localmente la firma y el certificado del AAB 1.0.2, código 3. [Firma de aplicaciones](https://support.google.com/googleplay/android-developer/answer/9842756)
- [x] Crear la ficha de Ritmo en la cuenta de desarrollador existente.
- [x] Subir el AAB firmado con `ritmo.friendsinmotion.com` y añadir probadores al canal interno. Play Console aceptó el archivo.
- [x] Activar la versión 1.0.2 (código 3) en el canal interno y compartir el enlace con los probadores. El titular confirmó ambos pasos.
- [x] Comprobar la instalación desde Google Play. El titular instaló Ritmo 1.0.2 (código 3) y confirmó que abrió correctamente. [Prueba interna de Google Play](https://support.google.com/googleplay/android-developer/answer/9845334)
- [ ] Revisar el informe previo al lanzamiento del código 3 cuando Play Console lo muestre. Anotar los fallos de estabilidad, rendimiento y accesibilidad junto con los resultados de la [prueba en móviles](PRUEBAS-PUBLICACION.md). [Informe previo al lanzamiento](https://support.google.com/googleplay/android-developer/answer/9842757?hl=es)
- [x] Implementar y probar la eliminación en Mi cuenta con los emuladores. Publicar y verificar las reglas de producción en Firebase `ritmo-79f83`. El cierre conserva un indicador técnico por identificador de cuenta para bloquear nuevas escrituras de sesiones anteriores.
- [x] Preparar y enlazar desde Ajustes la política de privacidad y la página pública para eliminar la cuenta desde un navegador.
- [x] Publicar y verificar sin iniciar sesión la [política de privacidad](https://ritmo.friendsinmotion.com/privacidad.html) y la [página de eliminación de cuenta](https://ritmo.friendsinmotion.com/eliminar-cuenta.html) en OVH.
- [x] Guardar en Play Console ambas URL y declarar que Ritmo no contiene anuncios. El titular confirmó los cambios.
- [ ] Revisar la identificación del responsable antes de enviar la ficha a revisión. [Contenido de la aplicación](https://support.google.com/googleplay/android-developer/answer/9859455) · [Política de datos de usuario](https://support.google.com/googleplay/android-developer/answer/10144311)
- [ ] Completar Seguridad de los datos, el acceso para revisión, la clasificación de contenido y la declaración de salud para la función de registro de actividad física. [Seguridad de los datos](https://support.google.com/googleplay/android-developer/answer/10787469) · [Declaración de salud](https://support.google.com/googleplay/android-developer/answer/14738291)
- [ ] Preparar la ficha en español con descripción, icono, capturas y correo de soporte. Probar inicio de sesión, sincronización, temporizadores, avisos y eliminación de cuenta en el paquete distribuido por Play.
- [ ] Incorporar al próximo AAB y al despliegue web la corrección que evita que otra cuenta sincronice las copias locales de una cuenta eliminada. El código y la prueba de regresión están preparados. Verificar con dos cuentas ficticias antes de producción.
- [ ] Completar la prueba cerrada. El titular está a la espera de que los probadores se inscriban. Para las cuentas que tienen este requisito, al solicitar acceso deben seguir inscritos al menos 12 probadores que hayan acumulado 14 días consecutivos cada uno. Consultar el recuento en el panel de Play Console. [Requisitos de prueba](https://support.google.com/googleplay/android-developer/answer/14151465)
- [ ] Solicitar acceso a producción cuando Play Console lo habilite. Preparar con los resultados reales de la prueba un resumen de cómo se reclutó a los probadores, qué probaron, qué comentarios hicieron y qué se cambió. [Solicitud de acceso a producción](https://support.google.com/googleplay/android-developer/answer/14151465)

## Borrador de la solicitud de acceso a producción

Google Play solicita información sobre la prueba cerrada, la aplicación y su preparación para producción. Completa los campos entre corchetes con los resultados de la prueba cerrada y las opciones que muestre Play Console. [Preguntas de la solicitud](https://support.google.com/googleplay/android-developer/answer/14151465?hl=es)

### Prueba cerrada

- **Dificultad de reclutamiento.** Seleccionar la opción que refleje cómo fue el reclutamiento. Anotar cómo se invitó a los probadores y qué dificultades hubo, si las hubo.
- **Participación.** «La prueba se realizó con [versión y código]. Los probadores usaron [funciones y recorridos realmente probados]. En comparación con el uso previsto, observamos [diferencias o limitaciones]».
- **Comentarios.** «Recogimos comentarios mediante [canal utilizado]. Los temas principales fueron [comentarios comprobados]. Reprodujimos [incidencias] en [dispositivos o versiones de Android]».

### Aplicación

- **Público previsto.** «Ritmo está dirigida a personas que entrenan por su cuenta y quieren registrar sus sesiones, practicar movilidad guiada o usar intervalos de concentración y descanso». Confirmar el grupo de edad por separado en la declaración de público objetivo.
- **Valor que aporta.** «Ritmo reúne el registro de entrenamientos, las rutinas de movilidad y un temporizador Pomodoro. Las tres secciones funcionan sin cuenta. Quien quiera consultar sus entrenamientos desde Android y la web puede activar la sincronización de Gimnasio».
- **Descargas estimadas durante el primer año.** Elegir el intervalo que se ajuste a la difusión prevista. Falta la estimación del titular.

### Preparación para producción

- **Cambios a partir de la prueba cerrada.** «Tras recibir [hallazgo], cambiamos [comportamiento] en [versión o código]. Verificamos el cambio repitiendo [recorrido]». Repetir para los cambios relevantes. Registrar aparte cualquier incidencia que siga abierta.
- **Criterio para lanzar.** «Comprobamos [recorridos superados] en [dispositivos y versiones de Android]. Revisamos los comentarios y [informe previo al lanzamiento, si está disponible]. El resultado de la comprobación final fue [resultado verificable]».

La instalación y apertura de la versión 1.0.2 (código 3) desde Google Play están confirmadas para la prueba interna. Usar el [registro de la prueba cerrada](PRUEBAS-PUBLICACION.md#registro-de-la-prueba-cerrada) para completar la solicitud con los datos del canal cerrado.

## Desplegar la redirección en OVH

Sube el paquete a la carpeta raíz del subdominio `ritmo.friendsinmotion.com`. El paquete incluye el archivo oculto [`.htaccess`](deploy/ovh/.htaccess), que aplica la redirección solo al subdominio de Ritmo. Si ya hay un `.htaccess` en esa carpeta, conserva una copia e incorpora estas reglas antes de las reglas generales que reescriban las rutas. No alteres el archivo de la web principal.

Verificado en OVH. La portada y las páginas de privacidad y eliminación devuelven un `301` desde HTTP, conservan la ruta y los parámetros y cargan con un único salto a HTTPS. El bloque condicional original omitía las cabeceras. Las directivas `Header` se aplican ahora desde el directorio raíz de Ritmo. Las respuestas incluyen HSTS con `max-age=300`, CSP estricta aplicada, protección MIME, restricción de marcos, política de referencias y política de permisos. [Documentación de Apache sobre mod_headers](https://httpd.apache.org/docs/current/en/mod/mod_headers.html)

Antes de aplicar la CSP estricta, se probaron en dos sesiones de navegador el registro, la verificación de correo, el inicio de sesión y la sincronización bidireccional con cuentas ficticias en Firebase Emulator. En esa prueba se sustituyeron los orígenes de conexión de Firebase por los puertos locales de los emuladores. Tras publicar la política exacta con los orígenes de Firebase de producción, se verificó la sincronización real bajo la política aplicada y sin avisos de CSP.

La prueba en Firebase Emulator confirma la recuperación de contraseña con enlace de un solo uso y que el límite de 800.000 bytes rechaza una subida sobredimensionada sin tocar la copia sincronizada anterior. Queda comprobar la entrega del correo de recuperación y observar las cuotas con tráfico real en producción.

## Correo

La versión pública usa el correo de Firebase para verificar cuentas y recuperar contraseñas. El correo semanal del servidor histórico y las comunicaciones comerciales quedan fuera del lanzamiento. Si se introduce marketing, solicita una autorización específica y opcional antes de enviar, conserva la prueba y la versión del texto aceptado, identifica al remitente y ofrece una baja sencilla y gratuita en cada comunicación. [LSSI, artículos 20 a 22](https://www.boe.es/buscar/act.php?id=BOE-A-2002-13758#a20)

## Configuración de la beta histórica

El proyecto `ritmo-79f83` está en el plan Spark. Se registró la aplicación «Ritmo Web y Android», se habilitó el acceso con correo y contraseña y se creó Firestore Standard en Madrid. Las reglas de acceso por propietario están publicadas. La preparación local usa la configuración pública de esa aplicación desde `.env`.

La beta de GitHub Pages se retiró después de publicar y comprobar el aviso de traslado. El repositorio conserva el código, el historial y un enlace permanente a [la web oficial de OVH](https://ritmo.friendsinmotion.com/). Se verificó que Firebase Authentication ya no autoriza `niznescode.github.io` y mantiene autorizado `ritmo.friendsinmotion.com`.

## Preparar el proyecto Firebase

1. Crea un proyecto en el plan Spark y añade una aplicación web en la configuración del proyecto.
2. En Authentication, activa Correo electrónico/contraseña. En las plantillas, revisa los mensajes de verificación y recuperación. En Dominios autorizados, añade `ritmo.friendsinmotion.com`.
3. Crea una base Cloud Firestore en modo nativo. Publica [firestore.rules](firestore.rules) y [firestore.indexes.json](firestore.indexes.json) con `npx firebase-tools deploy --only firestore --project ID_DEL_PROYECTO`. Ejecuta antes `npx firebase-tools login` si la CLI solicita autenticarte. La app solo puede leer y escribir el documento de Gimnasio de su propia cuenta con el correo verificado.
4. Copia de la configuración de la aplicación web los campos públicos `apiKey`, `authDomain`, `projectId` y `appId`. Usa estos mismos valores en web y Android. El archivo `.env.example` muestra el formato.

Guías oficiales de [inicio con Firebase para web](https://firebase.google.com/docs/web/setup), [acceso por correo y contraseña](https://firebase.google.com/docs/auth/web/password-auth) y [reglas de Firestore](https://firebase.google.com/docs/firestore/security/get-started).

## Publicar la web

Para publicar la web, prepara la compilación con la configuración del proyecto Firebase y sube el contenido de `dist/pages` a la carpeta de Ritmo en OVH. Conserva el [archivo de redirección y cabeceras](deploy/ovh/.htaccess) de ese subdominio. GitHub conserva el código y el historial de cambios.

Para preparar la web localmente, ejecuta `npm ci` y `npm run build:pages`. Una compilación local sin configuración de Firebase permite utilizar Ritmo en el navegador sin cuenta.

## Preparar Android y comprobar el acceso

Para compilar el AAB de la ficha existente de Play, ejecuta `gradlew.bat --init-script <ruta-al-repositorio>/scripts/play-package.init.gradle :app:bundleRelease` desde el proyecto Android. El archivo de inicialización selecciona `ritmo.friendsinmotion.com` para esa compilación. El APK habitual conserva su identificador `com.juancarniz.ritmo`. Firma el AAB con la clave de subida de Ritmo.

Con `RITMO_FIREBASE_CONFIG` en el archivo `.env` local, ejecuta `npm run android:prepare`. El parche de `dist/android-patch` contiene la misma configuración y el mismo código de Gimnasio que la web. Aplícalo y compila el APK con el procedimiento del proyecto Android.

Para comprobar la beta, crea una cuenta de prueba desde la web, verifica el correo, registra una sesión de Gimnasio y abre Ritmo en Android con la misma cuenta. Prueba también el cierre de sesión y la recuperación de contraseña. El alias se usa como nombre visible de la cuenta y el correo para entrar.

La prueba local de Firebase se ejecuta con `npx firebase-tools emulators:exec --only auth,firestore --project demo-ritmo "node tests/firebase-emulator.js"`. Comprueba la verificación simulada, la recuperación de datos en otra sesión, el control de revisiones y el aislamiento entre cuentas.

La primera versión sincroniza un documento de hasta 800.000 bytes por cuenta. Si se alcanza el límite, las series pueden seguir guardándose en el dispositivo y exportarse desde Gimnasio. El correo semanal pertenece al servicio anterior y queda pendiente de conectar a Firebase.
