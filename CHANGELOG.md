# Historial de Ritmo

## En pruebas · Contacto de Ritmo

- El contacto de Ajustes, la política de privacidad y la ayuda para eliminar una cuenta usan ritmo@friendsinmotion.com.

## En pruebas · Reintentos de sincronización

- La sincronización automática evita hacer peticiones cuando el navegador está sin conexión. Tras fallos temporales aumenta la espera entre reintentos, con un máximo de cinco minutos. La opción de sincronizar manualmente sigue disponible.
- Se verifica que Firebase Authentication conserva el dominio de OVH y ya no autoriza la beta retirada de GitHub Pages.

## En pruebas · CSP estricta

- Se activa la CSP estricta en OVH tras probar el registro, inicio de sesión y sincronización en navegador con Firebase Emulator y verificar la sincronización real con la política aplicada.

## En pruebas · Auditoría previa a la publicación

- Se mejora el contraste del pie y se asocia el diálogo de edición con su título accesible.
- La política explica el uso del correo de cuenta, las opciones sobre datos y la conservación del indicador de cierre.
- Se prepara para OVH una regla de redirección a HTTPS y se añade la lista interactiva de publicación.

## En pruebas · Privacidad y ayuda para eliminar la cuenta

- Mi cuenta queda al final de Ajustes, con acceso directo desde Gimnasio.
- La política de privacidad y la página pública de eliminación de cuenta están enlazadas desde Acerca de Ritmo. La página de eliminación permite acceder al formulario de borrado por web y contactar con soporte.

## En pruebas · Eliminación de cuenta

- Mi cuenta permite eliminar el acceso y el documento de Gimnasio guardado en Firebase tras confirmar la contraseña. Las copias locales se conservan.
- Firestore conserva solo un indicador de cierre bajo el identificador de la cuenta para impedir que otra sesión vuelva a crear el documento eliminado.

## En pruebas · Mi cuenta y Despertar

- Mi cuenta muestra el nombre de usuario, el correo y la fecha de la última sincronización completada en el dispositivo.
- Despertar muestra Mis rutinas a la izquierda y Preparadas a la derecha. La vista inicial se puede elegir en Ajustes.

## En pruebas · Eliminación de entrenamientos

- Los cambios de Gimnasio se envían a Firebase aunque el entrenamiento seleccionado tenga series pendientes. Se conservan las series registradas al eliminar un entrenamiento.
- Los cambios recibidos que afectan a una sesión en curso esperan hasta que se pueda actualizar sin interrumpirla.

## En pruebas · Ajustes antes de Google Play

- Gimnasio distingue el acceso a la cuenta del inicio de entrenamiento. Las confirmaciones identifican la rutina y se aclaran los errores de importación.
- Ajustes muestra la versión y el contacto. La sincronización y la ayuda de instalación cambian con el idioma.
- Despertar alterna todos los ejercicios de cada bloque, incluidos los estáticos. Se comprueban las duraciones con pausas y los textos de los cuatro idiomas.
- Se adapta la cabecera a pantallas estrechas y se prueba el intercambio de cambios en ambos sentidos con los emuladores de Firebase.

## En pruebas · Resúmenes desplegables

- Última sesión y Sesión anterior empiezan cerradas. Cada cabecera muestra la fecha y permite consultar la tabla por separado o abrir ambas para comparar.
- El modo entrenador queda en pausa.

## En pruebas · [b0526e9](https://github.com/NiznesCode/ritmo/commit/b0526e9)

- Gimnasio muestra las dos sesiones más recientes del entrenamiento elegido. Cada tabla indica la fecha y una fila por serie con el resultado real y el peso.
- Al crear o editar un entrenamiento se pueden copiar ejercicios guardados. La biblioteca local conserva las variantes de series, repeticiones o duración y descanso. Las rutinas importadas y sincronizadas también aportan ejercicios.
- Se han comprobado las 13 pruebas del proyecto, la compilación Android y el recorrido de guardar, terminar, recargar y reutilizar en el navegador.
- Pendientes de publicación en OVH y de prueba en un teléfono. El [modo entrenador](ENTRENADORES.md) está en estudio.

## Hitos anteriores

- [Importación desde Ajustes](https://github.com/NiznesCode/ritmo/commit/84839a2) junto a la exportación de Gimnasio.
- [Accesos rápidos](https://github.com/NiznesCode/ritmo/commit/8bdd7b1) para crear y editar entrenamientos, inicio en Gimnasio y editor compacto.
- [Importación JSON](https://github.com/NiznesCode/ritmo/commit/0976051) que conserva las rutinas existentes.
- [Beta web](https://github.com/NiznesCode/ritmo/commit/2081638) con cuentas de Firebase.
