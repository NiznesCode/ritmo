# Pruebas previas a la publicación de Ritmo

## Resultados

| Prueba | Entorno | Resultado |
|---|---|---|
| Recuperar un entrenamiento | Web aislada con datos ficticios | Se registró una serie de tres. Al recargar reaparecieron la serie y el descanso activo. |
| Uso sin conexión a la web | Aplicación web con el servidor local apagado | Tras recargar siguió disponible la rutina con su serie. Pomodoro y una rutina preparada de Despertar arrancaron desde la copia local. |
| Exportar e importar una rutina | Dos orígenes web locales sin cuenta Firebase | Se exportó un JSON desde una sesión y se recuperó la rutina en el segundo origen, que estaba vacío. |
| Alta, inicio de sesión y sincronización | Firebase Emulator en navegador | Se comprobó el registro con correo ficticio, la verificación y los cambios de rutina en ambos sentidos con CSP aplicada. También se probó la recuperación de contraseña en el emulador. |
| Código y despliegue actual | Repositorio y OVH | Pasaron las 16 pruebas automáticas y la comprobación de sintaxis y recursos. Las páginas públicas de privacidad y eliminación y los archivos con las mejoras de accesibilidad coinciden con la versión de OVH. |
| Reintentos de sincronización | OVH y Firebase Emulator | Los scripts de sincronización y caché que sirve OVH coinciden con la entrega. Se comprobaron los dominios autorizados y la CSP de Firebase. Pasaron 17 pruebas automáticas y la suite de Firebase con cuentas ficticias. Falta repetir con una sesión web de Ritmo en producción. |
| Paquete de distribución | AAB preliminar sin firmar | Se inspeccionaron los permisos, el identificador, la API objetivo y los recursos. La compilación no contiene bibliotecas nativas. |
| Android disponible | V2041, Android 13, API 33 | Android confirmó la instalación de Ritmo 1.0.2, código 3, con el permiso de notificaciones concedido. No se pulsaron alarmas ni se cambió la red o el ahorro de batería. |
| Instalación y apertura desde Google Play | Canal de prueba interna, Ritmo 1.0.2, código 3 | El titular instaló la app desde Google Play y confirmó que abrió correctamente. |
| Regresión de código | `npm test` y `npm run check` | Pasaron las 18 pruebas automáticas, incluida la prueba de cambio de cuenta tras el borrado, y la validación de sintaxis y recursos web. |
| Regresión de cuenta y Firestore | Firebase Emulator con datos ficticios | Pasó la suite de verificación, recuperación de contraseña, sincronización, borrado y aislamiento de cuentas. La prueba de correo usa el emulador. |
| Material de la ficha | Archivos de distribución de Play | Se verificó la firma de subida del AAB 1.0.2 (código 3), las dimensiones y el formato de los dos PNG y la longitud de los textos en los cuatro idiomas. |
| Segundo entorno Android | Emulador de API 37 | No arrancó. Falta el controlador de aceleración de Android Emulator en Windows. |
| Consumo | Firestore en producción, plan Spark | El intervalo mostrado del 20 de diciembre a las 09:00 al 21 de diciembre a las 08:00, UTC+1, registró 66 lecturas y 6 escrituras. Repetir durante la beta y revisar alertas si se amplía el uso. |
| Clave del navegador | Console de Google Cloud | La fila de la clave de Firebase muestra una lista de 25 API permitidas. Queda revisar las API concretas y las restricciones por aplicación antes de estrecharlas. |

## Pruebas restantes del paquete Android de Play

1. En un dispositivo limpio, instalar desde el canal de Play y registrar una cuenta ficticia. Confirmar entrega de la verificación y la recuperación de contraseña y comprobar que el enlace de recuperación solo se usa una vez.
2. Crear una rutina, registrar una serie y cortar la conectividad. Continuar el entrenamiento y cerrar y volver a abrir la app. Comprobar que se conserva el historial y el estado de la sesión. Volver a conectar y cotejarlo con la web.
3. Programar un intervalo corto de cada modo. Probar con pantalla bloqueada, con y sin permiso de notificaciones y avisos exactos y con ahorro de batería. Comprobar sonido, vibración y recuperación después de reiniciar. Repetir con TalkBack y revisar el foco del editor, la confirmación de borrado y los anuncios de cambios de fase.
4. Exportar una rutina ficticia a un JSON, abrirla con el selector de archivos de Android y confirmar que no se duplica si ya existe. En una compilación con la corrección de titularidad local, eliminar una cuenta de prueba con registros de Gimnasio, reabrir Ritmo e iniciar sesión con otra cuenta ficticia. Comprobar que la segunda cuenta no recibe los registros guardados en el dispositivo. Probar también el comportamiento de copia y restauración del sistema.
5. Repetir en otra versión de Android. Tomar capturas de las tres secciones con datos ficticios. Para probar una actualización de Play, partir de una versión anterior instalada desde Play con la misma firma.

La app de depuración y la distribuida por Play pueden tener firmas distintas. Conserva la instalación de uso diario hasta disponer de una copia verificada y de un dispositivo o entorno de pruebas apropiado.

## Recorridos para los probadores

| Recorrido | Qué probar | Resultado esperado |
|---|---|---|
| Gimnasio | Con una rutina ficticia, anotar una serie, activar modo avión y volver a abrir Ritmo. Desactivar modo avión y consultar la web si se está usando una cuenta de prueba. | La serie y el estado del entrenamiento se recuperan. Al volver la conexión, el registro aparece una sola vez en la web. |
| Pomodoro y Despertar | Iniciar un intervalo breve y bloquear la pantalla hasta que termine. Apuntar si estaban concedidos los permisos de avisos y alarmas. | El temporizador termina en el momento previsto y emite el aviso según los permisos y ajustes del móvil. |
| Cuenta | Registrar una cuenta ficticia con un correo accesible, verificarlo y usar «Olvidé mi contraseña». | Llegan ambos correos y la nueva contraseña permite volver a entrar. |

Para cada incidencia, anotar el modelo del móvil, la versión de Android, el recorrido, los pasos y el resultado. Si se adjunta una captura, ocultar los correos y datos personales.

## Registro de la prueba cerrada

- **Versión y código del canal cerrado.** Pendiente de confirmar en Play Console.
- **Inscripción.** Registrar el recuento agregado que muestre el panel y la fecha en que Play Console habilite la solicitud de producción.
- **Participación.** Anotar qué recorridos completaron los probadores, qué dispositivos o versiones de Android se cubrieron y qué funciones quedaron sin probar.
- **Comentarios y cambios.** Registrar el canal donde se recibió cada comentario, el problema observado, el cambio aplicado y el resultado al repetir la prueba. Mantener el registro sin nombres, correos ni credenciales.

| Fecha y versión | Recorrido y entorno | Resultado o comentario | Corrección y nueva comprobación |
|---|---|---|---|
| Pendiente |  |  |  |

Usar este registro para completar el [borrador de acceso a producción](PUBLICAR-RITMO.md#borrador-de-la-solicitud-de-acceso-a-producción).
