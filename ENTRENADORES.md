# Seguimiento de clientes en Ritmo

Propuesta para una prueba piloto. Las reglas actuales restringen cada cuenta de Gimnasio a su propietario verificado.

## Primera versión

1. El entrenador genera una invitación individual de un solo uso con caducidad. La comparte por enlace o QR. El cliente entra con su propia cuenta verificada, revisa la identidad del entrenador y el alcance, y acepta o rechaza. Si se usa un QR abierto, el entrenador confirma también la identidad de quien lo ha canjeado.
2. En **Mis clientes**, el entrenador ve la fecha de la última sesión compartida, las sesiones completadas esta semana y los ejercicios de cada sesión. La ficha distingue resultados registrados de objetivos previstos. Un día sin datos se muestra como pendiente de registro.
3. En **Mi entrenador**, el cliente selecciona las rutinas que comparte. Por defecto se envían solo los resultados posteriores al consentimiento, con un permiso adicional para el peso. Puede consultar y retirar el acceso.
4. En una segunda fase el entrenador propone una rutina con fecha y versión. El cliente la revisa y la incorpora como copia independiente. Las revisiones posteriores requieren aceptación y conservan el historial de lo realizado.

## Diseño con Firebase

El documento privado `gymAccounts/{uid}` contiene rutinas, series y sesiones juntas. Dar acceso a ese documento revelaría todo su contenido. Mantener sus permisos y publicar resúmenes separados para cada relación activa.

- Guardar invitaciones con identificador aleatorio, caducidad, emisor y estado. Validar el canje y los participantes en una transacción. Impedir listar invitaciones y reutilizar códigos. Para el piloto puede usarse un enlace compartido manualmente.
- Registrar la relación con identificadores de cliente y entrenador, permisos, fecha de aceptación y revocación. Solo el cliente puede ampliar el alcance. Una nueva relación obtiene un identificador nuevo.
- Guardar un resumen por sesión y relación, identificado por la sesión para evitar duplicados tras reintentos. Solo el cliente escribe resultados. El entrenador lee los autorizados y escribe únicamente sus propuestas. Aplicar las restricciones en Firestore y limitar cada consulta al participante correspondiente.
- Al revocar, bloquear las nuevas lecturas, retirar la ficha y limpiar la vista. Usar consultas en línea sin persistencia local del panel profesional. Definir retirada de copias compartidas y borrado de cuenta. Una revocación no recupera lo que alguien ya descargó.
- Medir lecturas, escrituras y almacenamiento con un grupo piloto. Paginar por semana. Si se automatizan invitaciones por correo o borrados, revisar el coste del servicio de ejecución.

## Criterios para abrir el piloto

- Probar en emuladores con dos clientes y dos entrenadores. Verificar acceso cruzado denegado, cuentas sin verificar, invitaciones caducadas, doble canje, permisos de peso, revocación, reconexión y edición concurrente.
- Probar la eliminación de cuenta y de datos asociados tanto desde la aplicación como mediante una solicitud web. Revisar la política de privacidad, la sección Seguridad de los datos y la declaración de aplicaciones de salud de Google Play antes de publicar.

Fuentes consultadas

- [Firebase · Condiciones y permisos en Firestore](https://firebase.google.com/docs/firestore/security/rules-conditions)
- [Firebase · Cuotas y precios](https://firebase.google.com/pricing)
- [Google Play · Datos de usuario y eliminación de cuentas](https://support.google.com/googleplay/android-developer/answer/10144311)
- [Google Play · Aplicaciones de salud y privacidad](https://support.google.com/googleplay/android-developer/answer/18977446)
